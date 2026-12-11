import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createPool, isDatabaseConfigured } from "../db.js";
import { hashPassword } from "../auth.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "../..");

async function main() {
  if (!isDatabaseConfigured()) {
    console.error(
      "ERROR: DATABASE_URL belum dikonfigurasi.\n" +
        "1. Salin file .env.example menjadi .env\n" +
        "2. Isi DATABASE_URL dengan Connection String dari Neon Console (https://console.neon.tech)\n" +
        "3. Jalankan ulang: npm run db:init"
    );
    process.exit(1);
  }

  const pool = createPool();
  const client = await pool.connect();

  try {
    console.log("1/3 Menjalankan skema 3NF (db/schema.sql) di Neon PostgreSQL...");
    const schemaSql = readFileSync(resolve(rootDir, "db/schema.sql"), "utf8");
    await client.query(schemaSql);

    console.log("2/3 Mengisi tabel referensi master (db/seed.sql)...");
    const seedSql = readFileSync(resolve(rootDir, "db/seed.sql"), "utf8");
    await client.query(seedSql);

    console.log("3/3 Mengisi data awal pengguna, balita, jadwal, sesi, dan KMS...");
    await client.query("BEGIN");

    const defaultHash = hashPassword("123456");

    // Seed Users
    const mariaRes = await client.query(
      `INSERT INTO pengguna (nama_lengkap, no_kontak, password_hash, peran, no_rt)
       VALUES ('Ibu Maria', '081234567890', $1, 'ibu', '03')
       ON CONFLICT (no_kontak) DO UPDATE SET nama_lengkap = EXCLUDED.nama_lengkap
       RETURNING id_pengguna`,
      [defaultHash]
    );
    const sitiRes = await client.query(
      `INSERT INTO pengguna (nama_lengkap, no_kontak, password_hash, peran, no_rt)
       VALUES ('Ibu Siti', '081987654321', $1, 'ibu', '02')
       ON CONFLICT (no_kontak) DO UPDATE SET nama_lengkap = EXCLUDED.nama_lengkap
       RETURNING id_pengguna`,
      [defaultHash]
    );
    const kaderRes = await client.query(
      `INSERT INTO pengguna (nama_lengkap, no_kontak, password_hash, peran, no_rt)
       VALUES ('Kader Rina', '0812', $1, 'kader', '03')
       ON CONFLICT (no_kontak) DO UPDATE SET nama_lengkap = EXCLUDED.nama_lengkap
       RETURNING id_pengguna`,
      [defaultHash]
    );

    const idMaria = mariaRes.rows[0].id_pengguna;
    const idSiti = sitiRes.rows[0].id_pengguna;
    const idKader = kaderRes.rows[0].id_pengguna;

    // Seed Toddlers
    const budiRes = await client.query(
      `INSERT INTO balita (id_ibu, nama_balita, nik, tanggal_lahir, jenis_kelamin)
       VALUES ($1, 'Adek Budi', '3578000000000001', '2025-08-15', 'L')
       ON CONFLICT (nik) DO UPDATE SET nama_balita = EXCLUDED.nama_balita
       RETURNING id_balita`,
      [idMaria]
    );
    await client.query(
      `INSERT INTO balita (id_ibu, nama_balita, nik, tanggal_lahir, jenis_kelamin)
       VALUES ($1, 'Adek Lala', '3578000000000002', '2025-11-10', 'P')
       ON CONFLICT (nik) DO UPDATE SET nama_balita = EXCLUDED.nama_balita`,
      [idSiti]
    );
    const naraRes = await client.query(
      `INSERT INTO balita (id_ibu, nama_balita, nik, tanggal_lahir, jenis_kelamin)
       VALUES ($1, 'Adek Nara', '3578000000000003', '2026-02-10', 'P')
       ON CONFLICT (nik) DO UPDATE SET nama_balita = EXCLUDED.nama_balita
       RETURNING id_balita`,
      [idMaria]
    );

    const idBudi = budiRes.rows[0].id_balita;
    const idNara = naraRes.rows[0].id_balita;

    // Lookup Balai Pertemuan RW 03
    const locRes = await client.query(
      `SELECT id_lokasi FROM lokasi_posyandu WHERE nama_lokasi = 'Balai Pertemuan RW 03' LIMIT 1`
    );
    const idLokasi = locRes.rows[0].id_lokasi;

    // Seed Schedules if empty
    const existingSch = await client.query(`SELECT COUNT(*)::int AS cnt FROM jadwal_posyandu`);
    let idJadwalOkt;
    if (existingSch.rows[0].cnt === 0) {
      const oktRes = await client.query(
        `INSERT INTO jadwal_posyandu (
           id_lokasi, nama_kegiatan, tanggal_kegiatan, waktu_mulai, waktu_selesai,
           status_penetapan, status_hari_h, dibuat_oleh
         )
         VALUES ($1, 'Posyandu Rutin Oktober 2026', '2026-10-15', '08:00', '11:00', 'Dikonfirmasi', 'Belum dibuka', $2)
         RETURNING id_jadwal`,
        [idLokasi, idKader]
      );
      idJadwalOkt = oktRes.rows[0].id_jadwal;

      await client.query(
        `INSERT INTO sesi_jadwal (id_jadwal, jam_mulai, jam_selesai, nama_sesi, deskripsi, urutan)
         VALUES
           ($1, '08:00', '09:00', 'Sesi pagi', 'Untuk balita yang butuh imunisasi. Ditangani nakes, antrean lebih singkat.', 1),
           ($1, '09:00', '11:00', 'Sesi santai', 'Untuk timbang rutin dan PMT. Lebih longgar jika tidak ada imunisasi.', 2)`,
        [idJadwalOkt]
      );

      await client.query(
        `INSERT INTO jadwal_posyandu (
           id_lokasi, nama_kegiatan, tanggal_kegiatan, waktu_mulai, waktu_selesai,
           status_penetapan, status_hari_h, dibuat_oleh
         )
         VALUES ($1, 'Posyandu Rutin November 2026', '2026-11-29', '08:00', '11:00', 'Belum Dipastikan', 'Belum dibuka', $2)`,
        [idLokasi, idKader]
      );
    } else {
      const firstSch = await client.query(
        `SELECT id_jadwal FROM jadwal_posyandu ORDER BY tanggal_kegiatan ASC LIMIT 1`
      );
      idJadwalOkt = firstSch.rows[0].id_jadwal;
    }

    // Seed Growth Records + 3NF junction catatan_layanan_tindakan
    const tindakanRows = await client.query(
      `SELECT id_tindakan FROM jenis_tindakan WHERE nama_tindakan IN ('Timbang', 'PMT')`
    );

    for (const item of [
      { idBalita: idBudi, bb: 9.8, tb: 78.0, note: "Pertumbuhan baik" },
      { idBalita: idNara, bb: 7.9, tb: 69.5, note: "Aktif dan sehat" },
    ]) {
      const catRes = await client.query(
        `INSERT INTO catatan_layanan (
           id_jadwal, id_balita, status_presensi, berat_badan_kg, tinggi_badan_cm,
           status_gizi, catatan_kader, dicatat_oleh
         )
         VALUES ($1, $2, 'Hadir', $3, $4, 'Naik', $5, $6)
         ON CONFLICT (id_jadwal, id_balita) DO NOTHING
         RETURNING id_catatan`,
        [idJadwalOkt, item.idBalita, item.bb, item.tb, item.note, idKader]
      );
      if (catRes.rows.length > 0) {
        const idCatatan = catRes.rows[0].id_catatan;
        for (const t of tindakanRows.rows) {
          await client.query(
            `INSERT INTO catatan_layanan_tindakan (id_catatan, id_tindakan)
             VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [idCatatan, t.id_tindakan]
          );
        }
      }
    }

    await client.query("COMMIT");

    const summary = await client.query(`
      SELECT 'pengguna' AS tabel, COUNT(*)::int AS jumlah FROM pengguna
      UNION ALL SELECT 'balita', COUNT(*)::int FROM balita
      UNION ALL SELECT 'lokasi_posyandu', COUNT(*)::int FROM lokasi_posyandu
      UNION ALL SELECT 'jadwal_posyandu', COUNT(*)::int FROM jadwal_posyandu
      UNION ALL SELECT 'sesi_jadwal', COUNT(*)::int FROM sesi_jadwal
      UNION ALL SELECT 'catatan_layanan', COUNT(*)::int FROM catatan_layanan
      UNION ALL SELECT 'jenis_tindakan', COUNT(*)::int FROM jenis_tindakan
      UNION ALL SELECT 'catatan_layanan_tindakan', COUNT(*)::int FROM catatan_layanan_tindakan
      UNION ALL SELECT 'jenis_imunisasi', COUNT(*)::int FROM jenis_imunisasi
      UNION ALL SELECT 'riwayat_imunisasi', COUNT(*)::int FROM riwayat_imunisasi
    `);

    console.log("\nInisialisasi Neon PostgreSQL selesai! Ringkasan tabel 3NF:");
    console.table(summary.rows);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Gagal menginisialisasi database Neon:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
