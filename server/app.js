import express from "express";
import { getSql, isDatabaseConfigured } from "./db.js";
import { hashPassword, verifyPassword } from "./auth.js";

const app = express();
app.use(express.json());

let checklistTableReady = false;

async function ensureChecklistTable(sql) {
  if (checklistTableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS ceklist_bawaan (
      id_balita        INTEGER     NOT NULL REFERENCES balita(id_balita) ON DELETE CASCADE,
      kode_item        VARCHAR(60) NOT NULL,
      sudah_siap       BOOLEAN     NOT NULL DEFAULT FALSE,
      diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (id_balita, kode_item)
    )
  `;
  checklistTableReady = true;
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function formatDateIndo(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function calculateAgeMonths(birthIso, refIso) {
  if (!birthIso || !refIso) return 0;
  const birth = new Date(`${birthIso}T00:00:00`);
  const ref = new Date(`${refIso}T00:00:00`);
  let months =
    (ref.getFullYear() - birth.getFullYear()) * 12 + (ref.getMonth() - birth.getMonth());
  if (ref.getDate() < birth.getDate()) months -= 1;
  return Math.max(0, months);
}

function getTargetKbm(ageMonths) {
  if (ageMonths <= 0) return null;
  if (ageMonths === 1) return 800;
  if (ageMonths === 2) return 900;
  if (ageMonths === 3) return 800;
  if (ageMonths === 4) return 600;
  if (ageMonths === 5) return 500;
  if (ageMonths === 6) return 400;
  if (ageMonths <= 11) return 300;
  return 200;
}

function parseActionList(rawActions) {
  if (!rawActions) return [];
  if (Array.isArray(rawActions)) {
    return [...new Set(rawActions.map((x) => String(x).trim()).filter((x) => x && x !== "-"))];
  }
  return [
    ...new Set(
      String(rawActions)
        .split(",")
        .map((x) => x.trim())
        .filter((x) => x && x !== "-")
    ),
  ];
}

async function fetchHydratedSchedules(sql) {
  const [scheduleRows, sessionRows] = await Promise.all([
    sql`
      SELECT
        j.id_jadwal,
        j.id_lokasi,
        j.nama_kegiatan,
        TO_CHAR(j.tanggal_kegiatan, 'YYYY-MM-DD') AS tanggal_kegiatan,
        TO_CHAR(j.waktu_mulai, 'HH24:MI') AS waktu_mulai,
        TO_CHAR(j.waktu_selesai, 'HH24:MI') AS waktu_selesai,
        j.status_penetapan,
        j.status_hari_h,
        COALESCE(TO_CHAR(j.perkiraan_buka_baru, 'HH24:MI'), '') AS perkiraan_buka_baru,
        COALESCE(j.keterangan_status, '') AS keterangan_status,
        l.nama_lokasi,
        COALESCE(l.alamat, '') AS alamat_lokasi,
        l.tautan_maps
      FROM jadwal_posyandu j
      JOIN lokasi_posyandu l ON l.id_lokasi = j.id_lokasi
      ORDER BY j.tanggal_kegiatan ASC, j.id_jadwal ASC
    `,
    sql`
      SELECT
        id_sesi,
        id_jadwal,
        TO_CHAR(jam_mulai, 'HH24:MI') AS jam_mulai,
        TO_CHAR(jam_selesai, 'HH24:MI') AS jam_selesai,
        nama_sesi,
        COALESCE(deskripsi, '') AS deskripsi,
        urutan
      FROM sesi_jadwal
      ORDER BY urutan ASC, jam_mulai ASC, id_sesi ASC
    `,
  ]);

  const sessionsBySchedule = new Map();
  for (const s of sessionRows) {
    const list = sessionsBySchedule.get(s.id_jadwal) || [];
    list.push({
      id_sesi: s.id_sesi,
      jam_mulai: s.jam_mulai,
      jam_selesai: s.jam_selesai,
      nama_sesi: s.nama_sesi,
      deskripsi: s.deskripsi,
    });
    sessionsBySchedule.set(s.id_jadwal, list);
  }

  return scheduleRows.map((row) => ({
    ...row,
    tanggal_label: formatDateIndo(row.tanggal_kegiatan),
    sesi: sessionsBySchedule.get(row.id_jadwal) || [],
  }));
}

async function fetchHydratedGrowth(sql) {
  const rows = await sql`
    SELECT
      c.id_catatan,
      c.id_jadwal,
      c.id_balita,
      c.status_presensi,
      c.berat_badan_kg,
      c.tinggi_badan_cm,
      COALESCE(c.status_gizi, '-') AS status_gizi,
      COALESCE(c.catatan_kader, '') AS catatan_kader,
      TO_CHAR(b.tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
      TO_CHAR(j.tanggal_kegiatan, 'YYYY-MM-DD') AS tanggal_kegiatan,
      COALESCE(
        ARRAY_AGG(jt.nama_tindakan ORDER BY jt.id_tindakan) FILTER (WHERE jt.nama_tindakan IS NOT NULL),
        ARRAY[]::VARCHAR[]
      ) AS tindakan_list
    FROM catatan_layanan c
    JOIN balita b ON b.id_balita = c.id_balita
    JOIN jadwal_posyandu j ON j.id_jadwal = c.id_jadwal
    LEFT JOIN catatan_layanan_tindakan clt ON clt.id_catatan = c.id_catatan
    LEFT JOIN jenis_tindakan jt ON jt.id_tindakan = clt.id_tindakan
    GROUP BY c.id_catatan, b.tanggal_lahir, j.tanggal_kegiatan
    ORDER BY c.id_catatan ASC
  `;

  return rows.map((r) => {
    const ageMonths = calculateAgeMonths(r.tanggal_lahir, r.tanggal_kegiatan);
    const isAbsen = r.status_presensi === "Absen";
    const actions = Array.isArray(r.tindakan_list) ? r.tindakan_list : [];
    return {
      id_catatan: r.id_catatan,
      id_jadwal: r.id_jadwal,
      id_balita: r.id_balita,
      status_presensi: r.status_presensi,
      berat_badan_kg: r.berat_badan_kg !== null ? String(parseFloat(r.berat_badan_kg)) : "",
      tinggi_badan_cm:
        r.tinggi_badan_cm !== null ? Number(r.tinggi_badan_cm).toFixed(1) : "",
      target_kbm_gram: isAbsen ? null : getTargetKbm(ageMonths),
      status_gizi: r.status_gizi,
      tindakan_list: actions,
      tindakan_layanan: isAbsen ? "-" : actions.join(", "),
      catatan_kader: r.catatan_kader,
    };
  });
}

async function resolveOrCreateLokasi(sql, namaLokasi, tautanMaps = "https://maps.google.com") {
  const cleanName = (namaLokasi || "Balai Pertemuan RW 03").trim();
  const existing = await sql`
    SELECT id_lokasi FROM lokasi_posyandu WHERE nama_lokasi = ${cleanName} LIMIT 1
  `;
  if (existing.length > 0) return existing[0].id_lokasi;

  const inserted = await sql`
    INSERT INTO lokasi_posyandu (nama_lokasi, tautan_maps)
    VALUES (${cleanName}, ${tautanMaps || "https://maps.google.com"})
    ON CONFLICT (nama_lokasi) DO UPDATE SET nama_lokasi = EXCLUDED.nama_lokasi
    RETURNING id_lokasi
  `;
  return inserted[0].id_lokasi;
}

// Health check
app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    if (!isDatabaseConfigured()) {
      return res.status(200).json({
        ok: false,
        configured: false,
        message: "DATABASE_URL belum diatur di .env",
      });
    }
    const sql = getSql();
    await sql`SELECT 1 AS ping`;
    return res.json({ ok: true, configured: true, provider: "neon-postgresql" });
  })
);

// Guard middleware for routes requiring Neon DB
app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      ok: false,
      code: "DATABASE_NOT_CONFIGURED",
      error: "Koneksi Neon belum dikonfigurasi. Isi DATABASE_URL pada file .env.",
    });
  }
  return next();
});

// Bootstrap all normalized tables for frontend initial state
app.get(
  "/api/bootstrap",
  asyncHandler(async (_req, res) => {
    const sql = getSql();
    await ensureChecklistTable(sql);
    const [users, toddlers, schedules, growthRecords, immunizations, locations, checklistRows] =
      await Promise.all([
        sql`
          SELECT
            id_pengguna,
            nama_lengkap AS name,
            no_kontak,
            peran AS role,
            no_rt
          FROM pengguna
          ORDER BY id_pengguna ASC
        `,
        sql`
          SELECT
            id_balita,
            id_ibu,
            nama_balita,
            TRIM(nik) AS nik,
            TO_CHAR(tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
            jenis_kelamin
          FROM balita
          ORDER BY id_balita ASC
        `,
        fetchHydratedSchedules(sql),
        fetchHydratedGrowth(sql),
        sql`
          SELECT
            ri.id_riwayat,
            ri.id_balita,
            ri.id_jadwal,
            ri.id_jenis_imunisasi,
            ji.nama_imunisasi,
            TO_CHAR(ri.tanggal_diberikan, 'YYYY-MM-DD') AS tanggal_diberikan,
            COALESCE(ri.catatan_kipi, '') AS catatan_kipi
          FROM riwayat_imunisasi ri
          JOIN jenis_imunisasi ji ON ji.id_jenis_imunisasi = ri.id_jenis_imunisasi
          ORDER BY ri.tanggal_diberikan ASC, ri.id_riwayat ASC
        `,
        sql`
          SELECT id_lokasi, nama_lokasi, COALESCE(alamat, '') AS alamat, tautan_maps
          FROM lokasi_posyandu
          ORDER BY id_lokasi ASC
        `,
        sql`
          SELECT id_balita, kode_item, sudah_siap
          FROM ceklist_bawaan
        `,
      ]);

    const checklistByChild = {};
    for (const row of checklistRows) {
      const key = String(row.id_balita);
      if (!checklistByChild[key]) checklistByChild[key] = {};
      checklistByChild[key][row.kode_item] = Boolean(row.sudah_siap);
    }

    return res.json({
      ok: true,
      users,
      toddlers,
      schedules,
      growthRecords,
      immunizations,
      locations,
      checklistByChild,
    });
  })
);

// Auth Login
app.post(
  "/api/auth/login",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const cleanedPhone = String(req.body?.noKontak || "")
      .replace(/\s+/g, "")
      .trim();
    const password = String(req.body?.password || "");
    const portalMode = String(req.body?.portalMode || "").trim();

    if (!cleanedPhone || !password) {
      return res
        .status(400)
        .json({ ok: false, error: "Nomor kontak dan kata sandi wajib diisi." });
    }

    const rows = await sql`
      SELECT id_pengguna, nama_lengkap AS name, no_kontak, password_hash, peran AS role, no_rt
      FROM pengguna
      WHERE no_kontak = ${cleanedPhone}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return res.status(401).json({
        ok: false,
        error: "Nomor kontak belum terdaftar. Hubungi kader Posyandu RW 03.",
      });
    }

    const found = rows[0];
    if (!verifyPassword(password, found.password_hash)) {
      return res.status(401).json({ ok: false, error: "Kata sandi salah." });
    }

    if ((portalMode === "ibu" || portalMode === "kader") && found.role !== portalMode) {
      return res.status(403).json({
        ok: false,
        error:
          portalMode === "kader"
            ? "Akun ini terdaftar sebagai Orang Tua. Silakan pindah ke tab Orang Tua untuk masuk."
            : "Akun ini terdaftar sebagai Kader. Silakan pindah ke tab Kader untuk masuk.",
      });
    }

    return res.json({
      ok: true,
      user: {
        id_pengguna: found.id_pengguna,
        name: found.name,
        no_kontak: found.no_kontak,
        role: found.role,
        no_rt: found.no_rt,
      },
    });
  })
);

// Update own profile (Ibu / Kader)
app.patch(
  "/api/users/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idPengguna = Number(req.params.id);
    const cleanName = String(req.body?.name || "").trim();
    const rawPassword = String(req.body?.password || "").trim();

    if (!idPengguna || !cleanName) {
      return res.status(400).json({ ok: false, error: "Nama lengkap wajib diisi." });
    }

    let rows;
    if (rawPassword) {
      const hashed = hashPassword(rawPassword);
      rows = await sql`
        UPDATE pengguna
        SET nama_lengkap = ${cleanName}, password_hash = ${hashed}
        WHERE id_pengguna = ${idPengguna}
        RETURNING id_pengguna, nama_lengkap AS name, no_kontak, peran AS role, no_rt
      `;
    } else {
      rows = await sql`
        UPDATE pengguna
        SET nama_lengkap = ${cleanName}
        WHERE id_pengguna = ${idPengguna}
        RETURNING id_pengguna, nama_lengkap AS name, no_kontak, peran AS role, no_rt
      `;
    }

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Pengguna tidak ditemukan." });
    }

    return res.json({ ok: true, user: rows[0] });
  })
);

// Register Ibu account (by Kader)
app.post(
  "/api/ibu",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const cleanName = String(req.body?.name || "").trim();
    const cleanedPhone = String(req.body?.no_kontak || "")
      .replace(/\s+/g, "")
      .trim();
    const cleanRt = String(req.body?.no_rt || "03").trim();
    const rawPassword = String(req.body?.password || "");

    if (!cleanName || !cleanedPhone || !rawPassword) {
      return res
        .status(400)
        .json({ ok: false, error: "Nama, nomor kontak, dan kata sandi wajib diisi." });
    }

    const dup = await sql`
      SELECT id_pengguna FROM pengguna WHERE no_kontak = ${cleanedPhone} LIMIT 1
    `;
    if (dup.length > 0) {
      return res.status(409).json({ ok: false, error: "Nomor kontak sudah terdaftar." });
    }

    const hashed = hashPassword(rawPassword);
    const inserted = await sql`
      INSERT INTO pengguna (nama_lengkap, no_kontak, password_hash, peran, no_rt)
      VALUES (${cleanName}, ${cleanedPhone}, ${hashed}, 'ibu', ${cleanRt})
      RETURNING id_pengguna, nama_lengkap AS name, no_kontak, peran AS role, no_rt
    `;

    return res.status(201).json({ ok: true, user: inserted[0] });
  })
);

// Update Ibu account (by Kader)
app.put(
  "/api/ibu/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idPengguna = Number(req.params.id);
    const cleanName = String(req.body?.name || "").trim();
    const cleanedPhone = String(req.body?.no_kontak || "")
      .replace(/\s+/g, "")
      .trim();
    const cleanRt = String(req.body?.no_rt || "03").trim();
    const rawPassword = String(req.body?.password || "").trim();

    if (!idPengguna || !cleanName || !cleanedPhone) {
      return res.status(400).json({ ok: false, error: "Nama dan nomor kontak wajib diisi." });
    }

    const dup = await sql`
      SELECT id_pengguna
      FROM pengguna
      WHERE no_kontak = ${cleanedPhone} AND id_pengguna <> ${idPengguna}
      LIMIT 1
    `;
    if (dup.length > 0) {
      return res
        .status(409)
        .json({ ok: false, error: "Nomor kontak sudah digunakan akun lain." });
    }

    let rows;
    if (rawPassword) {
      const hashed = hashPassword(rawPassword);
      rows = await sql`
        UPDATE pengguna
        SET nama_lengkap = ${cleanName},
            no_kontak = ${cleanedPhone},
            no_rt = ${cleanRt},
            password_hash = ${hashed}
        WHERE id_pengguna = ${idPengguna}
        RETURNING id_pengguna, nama_lengkap AS name, no_kontak, peran AS role, no_rt
      `;
    } else {
      rows = await sql`
        UPDATE pengguna
        SET nama_lengkap = ${cleanName},
            no_kontak = ${cleanedPhone},
            no_rt = ${cleanRt}
        WHERE id_pengguna = ${idPengguna}
        RETURNING id_pengguna, nama_lengkap AS name, no_kontak, peran AS role, no_rt
      `;
    }

    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Akun ibu tidak ditemukan." });
    }

    return res.json({ ok: true, user: rows[0] });
  })
);

// Add Toddler
app.post(
  "/api/toddlers",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idIbu = Number(req.body?.id_ibu);
    const namaBalita = String(req.body?.nama_balita || "").trim();
    const cleanedNik = String(req.body?.nik || "").trim();
    const tanggalLahir = String(req.body?.tanggal_lahir || "").trim();
    const jenisKelamin = String(req.body?.jenis_kelamin || "L").trim();

    if (!/^\d{16}$/.test(cleanedNik)) {
      return res
        .status(400)
        .json({ ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." });
    }
    if (!idIbu || !namaBalita || !tanggalLahir) {
      return res.status(400).json({ ok: false, error: "Data balita belum lengkap." });
    }

    const dup = await sql`SELECT id_balita FROM balita WHERE nik = ${cleanedNik} LIMIT 1`;
    if (dup.length > 0) {
      return res.status(409).json({ ok: false, error: "NIK balita sudah terdaftar." });
    }

    const inserted = await sql`
      INSERT INTO balita (id_ibu, nama_balita, nik, tanggal_lahir, jenis_kelamin)
      VALUES (${idIbu}, ${namaBalita}, ${cleanedNik}, ${tanggalLahir}, ${jenisKelamin})
      RETURNING
        id_balita,
        id_ibu,
        nama_balita,
        TRIM(nik) AS nik,
        TO_CHAR(tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
        jenis_kelamin
    `;

    return res.status(201).json({ ok: true, toddler: inserted[0] });
  })
);

// Update Toddler
app.put(
  "/api/toddlers/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idBalita = Number(req.params.id);
    const idIbu = Number(req.body?.id_ibu);
    const namaBalita = String(req.body?.nama_balita || "").trim();
    const cleanedNik = String(req.body?.nik || "").trim();
    const tanggalLahir = String(req.body?.tanggal_lahir || "").trim();
    const jenisKelamin = String(req.body?.jenis_kelamin || "L").trim();

    if (!/^\d{16}$/.test(cleanedNik)) {
      return res
        .status(400)
        .json({ ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." });
    }

    const dup = await sql`
      SELECT id_balita FROM balita WHERE nik = ${cleanedNik} AND id_balita <> ${idBalita} LIMIT 1
    `;
    if (dup.length > 0) {
      return res
        .status(409)
        .json({ ok: false, error: "NIK balita sudah terdaftar pada balita lain." });
    }

    const updated = await sql`
      UPDATE balita
      SET id_ibu = ${idIbu},
          nama_balita = ${namaBalita},
          nik = ${cleanedNik},
          tanggal_lahir = ${tanggalLahir},
          jenis_kelamin = ${jenisKelamin}
      WHERE id_balita = ${idBalita}
      RETURNING
        id_balita,
        id_ibu,
        nama_balita,
        TRIM(nik) AS nik,
        TO_CHAR(tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
        jenis_kelamin
    `;

    if (updated.length === 0) {
      return res.status(404).json({ ok: false, error: "Data balita tidak ditemukan." });
    }

    return res.json({ ok: true, toddler: updated[0] });
  })
);

// Create Schedule (normalizes nama_lokasi into lokasi_posyandu 3NF)
app.post(
  "/api/schedules",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const namaKegiatan = String(req.body?.nama_kegiatan || "").trim();
    const tanggalKegiatan = String(req.body?.tanggal_kegiatan || "").trim();
    const waktuMulai = String(req.body?.waktu_mulai || "08:00").trim();
    const waktuSelesai = String(req.body?.waktu_selesai || "11:00").trim();
    const namaLokasi = String(req.body?.nama_lokasi || "Balai Pertemuan RW 03").trim();
    const tautanMaps = String(req.body?.tautan_maps || "https://maps.google.com").trim();
    const statusPenetapan =
      req.body?.status_penetapan === "Dikonfirmasi" ? "Dikonfirmasi" : "Belum Dipastikan";

    if (!namaKegiatan || !tanggalKegiatan) {
      return res
        .status(400)
        .json({ ok: false, error: "Nama dan tanggal kegiatan wajib diisi." });
    }

    const idLokasi = await resolveOrCreateLokasi(sql, namaLokasi, tautanMaps);

    const inserted = await sql`
      INSERT INTO jadwal_posyandu (
        id_lokasi,
        nama_kegiatan,
        tanggal_kegiatan,
        waktu_mulai,
        waktu_selesai,
        status_penetapan,
        status_hari_h
      )
      VALUES (
        ${idLokasi},
        ${namaKegiatan},
        ${tanggalKegiatan},
        ${waktuMulai},
        ${waktuSelesai},
        ${statusPenetapan},
        'Belum dibuka'
      )
      RETURNING id_jadwal
    `;

    const allSchedules = await fetchHydratedSchedules(sql);
    const created = allSchedules.find((s) => s.id_jadwal === inserted[0].id_jadwal);
    return res.status(201).json({ ok: true, schedule: created });
  })
);

// Update Schedule & normalized sesi_jadwal
app.patch(
  "/api/schedules/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idJadwal = Number(req.params.id);
    const existing = await sql`
      SELECT
        id_jadwal,
        id_lokasi,
        status_penetapan,
        status_hari_h,
        TO_CHAR(perkiraan_buka_baru, 'HH24:MI') AS perkiraan_buka_baru,
        keterangan_status
      FROM jadwal_posyandu
      WHERE id_jadwal = ${idJadwal}
      LIMIT 1
    `;

    if (existing.length === 0) {
      return res.status(404).json({ ok: false, error: "Jadwal tidak ditemukan." });
    }

    const curr = existing[0];
    const nextStatusPenetapan = req.body?.status_penetapan ?? curr.status_penetapan;
    const nextStatusHariH = req.body?.status_hari_h ?? curr.status_hari_h;
    const rawDelayTime =
      req.body?.perkiraan_buka_baru !== undefined
        ? String(req.body.perkiraan_buka_baru || "")
            .replace(".", ":")
            .trim()
        : curr.perkiraan_buka_baru;
    const nextDelayTime = rawDelayTime || null;
    const nextKeterangan =
      req.body?.keterangan_status !== undefined
        ? String(req.body.keterangan_status || "").trim() || null
        : curr.keterangan_status;

    let nextIdLokasi = curr.id_lokasi;
    if (req.body?.nama_lokasi) {
      nextIdLokasi = await resolveOrCreateLokasi(sql, req.body.nama_lokasi, req.body.tautan_maps);
    }

    await sql`
      UPDATE jadwal_posyandu
      SET id_lokasi = ${nextIdLokasi},
          status_penetapan = ${nextStatusPenetapan},
          status_hari_h = ${nextStatusHariH},
          perkiraan_buka_baru = ${nextDelayTime},
          keterangan_status = ${nextKeterangan}
      WHERE id_jadwal = ${idJadwal}
    `;

    // Sync normalized sesi_jadwal rows when sesi array is patched
    if (Array.isArray(req.body?.sesi)) {
      await sql`DELETE FROM sesi_jadwal WHERE id_jadwal = ${idJadwal}`;
      for (let i = 0; i < req.body.sesi.length; i += 1) {
        const s = req.body.sesi[i];
        const jamMulai = String(s.jam_mulai || "08:00").replace(".", ":");
        const jamSelesai = String(s.jam_selesai || "09:00").replace(".", ":");
        const namaSesi = String(s.nama_sesi || "").trim();
        const deskripsi = String(s.deskripsi || "").trim() || null;
        if (namaSesi) {
          await sql`
            INSERT INTO sesi_jadwal (id_jadwal, jam_mulai, jam_selesai, nama_sesi, deskripsi, urutan)
            VALUES (${idJadwal}, ${jamMulai}, ${jamSelesai}, ${namaSesi}, ${deskripsi}, ${i + 1})
          `;
        }
      }
    }

    const allSchedules = await fetchHydratedSchedules(sql);
    const updated = allSchedules.find((s) => s.id_jadwal === idJadwal);
    return res.json({ ok: true, schedule: updated });
  })
);

// Delete unconfirmed prediction schedule
app.delete(
  "/api/schedules/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idJadwal = Number(req.params.id);
    await sql`
      DELETE FROM jadwal_posyandu
      WHERE id_jadwal = ${idJadwal} AND status_penetapan <> 'Dikonfirmasi'
    `;
    return res.json({ ok: true, deletedId: idJadwal });
  })
);

// Upsert Growth / KMS Record + 3NF catatan_layanan_tindakan
app.put(
  "/api/growth",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idJadwal = Number(req.body?.id_jadwal);
    const idBalita = Number(req.body?.id_balita);
    const statusPresensi = String(req.body?.status_presensi || "Hadir").trim();
    const isAbsen = statusPresensi === "Absen";

    const parsedBb = parseFloat(req.body?.berat_badan_kg);
    const parsedTb = parseFloat(req.body?.tinggi_badan_cm);
    const beratBadan = !isAbsen && !Number.isNaN(parsedBb) && parsedBb > 0 ? parsedBb : null;
    const tinggiBadan = !isAbsen && !Number.isNaN(parsedTb) && parsedTb > 0 ? parsedTb : null;
    const statusGizi = isAbsen ? "-" : String(req.body?.status_gizi || "-").trim();
    const catatanKader = String(req.body?.catatan_kader || "").trim() || null;

    if (!idJadwal || !idBalita) {
      return res.status(400).json({ ok: false, error: "Jadwal dan balita wajib dipilih." });
    }

    const upserted = await sql`
      INSERT INTO catatan_layanan (
        id_jadwal,
        id_balita,
        status_presensi,
        berat_badan_kg,
        tinggi_badan_cm,
        status_gizi,
        catatan_kader,
        diperbarui_pada
      )
      VALUES (
        ${idJadwal},
        ${idBalita},
        ${statusPresensi},
        ${beratBadan},
        ${tinggiBadan},
        ${statusGizi},
        ${catatanKader},
        NOW()
      )
      ON CONFLICT (id_jadwal, id_balita) DO UPDATE
      SET status_presensi = EXCLUDED.status_presensi,
          berat_badan_kg = EXCLUDED.berat_badan_kg,
          tinggi_badan_cm = EXCLUDED.tinggi_badan_cm,
          status_gizi = EXCLUDED.status_gizi,
          catatan_kader = EXCLUDED.catatan_kader,
          diperbarui_pada = NOW()
      RETURNING id_catatan
    `;

    const idCatatan = upserted[0].id_catatan;

    // Normalize actions into jenis_tindakan + catatan_layanan_tindakan (3NF)
    await sql`DELETE FROM catatan_layanan_tindakan WHERE id_catatan = ${idCatatan}`;
    const actionItems = isAbsen
      ? []
      : parseActionList(req.body?.tindakan_list ?? req.body?.tindakan_layanan);

    for (const actionName of actionItems) {
      const masterRow = await sql`
        INSERT INTO jenis_tindakan (nama_tindakan)
        VALUES (${actionName})
        ON CONFLICT (nama_tindakan) DO UPDATE SET nama_tindakan = EXCLUDED.nama_tindakan
        RETURNING id_tindakan
      `;
      await sql`
        INSERT INTO catatan_layanan_tindakan (id_catatan, id_tindakan)
        VALUES (${idCatatan}, ${masterRow[0].id_tindakan})
        ON CONFLICT DO NOTHING
      `;
    }

    const allGrowth = await fetchHydratedGrowth(sql);
    const saved = allGrowth.find((g) => g.id_catatan === idCatatan);
    return res.json({ ok: true, record: saved });
  })
);

// Add Immunization Record (normalizes vaccine into jenis_imunisasi 3NF)
app.post(
  "/api/immunizations",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idBalita = Number(req.body?.id_balita);
    const idJadwal = req.body?.id_jadwal ? Number(req.body.id_jadwal) : null;
    const namaImunisasi = String(req.body?.nama_imunisasi || "").trim();
    const tanggalDiberikan = String(req.body?.tanggal_diberikan || "").trim();
    const catatanKipi = String(req.body?.catatan_kipi || "").trim() || null;

    if (!idBalita || !namaImunisasi || !tanggalDiberikan) {
      return res
        .status(400)
        .json({ ok: false, error: "Balita, nama imunisasi, dan tanggal wajib diisi." });
    }

    const masterRows = await sql`
      INSERT INTO jenis_imunisasi (nama_imunisasi)
      VALUES (${namaImunisasi})
      ON CONFLICT (nama_imunisasi) DO UPDATE SET nama_imunisasi = EXCLUDED.nama_imunisasi
      RETURNING id_jenis_imunisasi, nama_imunisasi
    `;
    const idJenis = masterRows[0].id_jenis_imunisasi;

    const inserted = await sql`
      INSERT INTO riwayat_imunisasi (
        id_balita,
        id_jenis_imunisasi,
        id_jadwal,
        tanggal_diberikan,
        catatan_kipi
      )
      VALUES (${idBalita}, ${idJenis}, ${idJadwal}, ${tanggalDiberikan}, ${catatanKipi})
      RETURNING
        id_riwayat,
        id_balita,
        id_jadwal,
        id_jenis_imunisasi,
        TO_CHAR(tanggal_diberikan, 'YYYY-MM-DD') AS tanggal_diberikan,
        COALESCE(catatan_kipi, '') AS catatan_kipi
    `;

    return res.status(201).json({
      ok: true,
      immunization: {
        ...inserted[0],
        nama_imunisasi: masterRows[0].nama_imunisasi,
      },
    });
  })
);

// Delete Immunization Record
app.delete(
  "/api/immunizations/:id",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    const idRiwayat = Number(req.params.id);
    await sql`DELETE FROM riwayat_imunisasi WHERE id_riwayat = ${idRiwayat}`;
    return res.json({ ok: true, deletedId: idRiwayat });
  })
);

// Upsert Checklist Bawaan per Balita
app.put(
  "/api/checklist",
  asyncHandler(async (req, res) => {
    const sql = getSql();
    await ensureChecklistTable(sql);

    const idBalita = Number(req.body?.id_balita);
    const kodeItem = String(req.body?.kode_item || "").trim();
    const sudahSiap = Boolean(req.body?.sudah_siap);

    if (!idBalita || !kodeItem) {
      return res
        .status(400)
        .json({ ok: false, error: "id_balita dan kode_item wajib diisi." });
    }

    await sql`
      INSERT INTO ceklist_bawaan (id_balita, kode_item, sudah_siap, diperbarui_pada)
      VALUES (${idBalita}, ${kodeItem}, ${sudahSiap}, NOW())
      ON CONFLICT (id_balita, kode_item)
      DO UPDATE SET
        sudah_siap = EXCLUDED.sudah_siap,
        diperbarui_pada = NOW()
    `;

    return res.json({
      ok: true,
      item: { id_balita: idBalita, kode_item: kodeItem, sudah_siap: sudahSiap },
    });
  })
);

// Centralized JSON error handler
app.use((err, _req, res, _next) => {
  console.error("[PosyanduHub API Error]", err);
  const status = err.code === "DATABASE_NOT_CONFIGURED" ? 503 : 500;
  res.status(status).json({
    ok: false,
    code: err.code || "INTERNAL_ERROR",
    error: err.message || "Terjadi kesalahan pada server.",
  });
});

export default app;
