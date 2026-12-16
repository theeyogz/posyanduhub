function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const APP_TODAY_ISO = getTodayIso();

const MONTH_SHORT_ID = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

const MONTH_TITLE_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTH_LONG_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAY_LONG_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function calculateAgeMonths(birthDateStr, refDateStr = APP_TODAY_ISO) {
  if (!birthDateStr) return 0;
  const birth = new Date(`${birthDateStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime())) return 0;

  let months =
    (ref.getFullYear() - birth.getFullYear()) * 12 + (ref.getMonth() - birth.getMonth());
  if (ref.getDate() < birth.getDate()) {
    months -= 1;
  }
  return Math.max(0, months);
}

export function maskNik(nik) {
  if (!nik || nik.length < 8) return nik || "-";
  return `${nik.slice(0, 4)}••••••••${nik.slice(-4)}`;
}

export function formatBirthDateIndo(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatShortDateIndo(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${date.getDate()} ${MONTH_TITLE_ID[date.getMonth()]} ${date.getFullYear()}`;
}

export function getDateBadgeParts(isoDate) {
  if (!isoDate) {
    return {
      monthShort: "OKT",
      monthTitle: "Okt",
      monthLong: "Oktober",
      day: "15",
      year: "2026",
      weekday: "Kamis",
      shortTitle: "Kamis, 15 Okt",
      monthYear: "Oktober 2026",
      fullDate: "Kamis, 15 Oktober 2026",
      dayMonth: "15 Okt",
    };
  }
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return getDateBadgeParts(null);
  }
  const m = date.getMonth();
  const d = date.getDate();
  const y = date.getFullYear();
  const wd = WEEKDAY_LONG_ID[date.getDay()];
  return {
    monthShort: MONTH_SHORT_ID[m],
    monthTitle: MONTH_TITLE_ID[m],
    monthLong: MONTH_LONG_ID[m],
    day: String(d).padStart(2, "0"),
    year: String(y),
    weekday: wd,
    shortTitle: `${wd}, ${d} ${MONTH_TITLE_ID[m]}`,
    monthYear: `${MONTH_LONG_ID[m]} ${y}`,
    fullDate: `${wd}, ${d} ${MONTH_LONG_ID[m]} ${y}`,
    dayMonth: `${d} ${MONTH_TITLE_ID[m]}`,
  };
}

export function getDayDiff(fromIso, toIso) {
  if (!fromIso || !toIso) return 0;
  const d1 = new Date(`${fromIso}T00:00:00`);
  const d2 = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 0;
  return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}

export function getCountdownLabel(isoDate, refIso = APP_TODAY_ISO) {
  if (!isoDate) return "-";
  const diff = getDayDiff(refIso, isoDate);
  if (diff < 0) return "Sudah lewat";
  if (diff === 0) return "Hari ini";
  return `${diff} hari lagi`;
}

export function getNextConfirmedSchedule(schedules = []) {
  if (!schedules.length) return null;
  const sorted = [...schedules].sort((a, b) =>
    (a.tanggal_kegiatan || "").localeCompare(b.tanggal_kegiatan || "")
  );

  const upcomingConfirmed = sorted.find(
    (s) =>
      s.status_penetapan === "Dikonfirmasi" &&
      s.status_hari_h !== "Selesai" &&
      (s.tanggal_kegiatan || "") >= APP_TODAY_ISO
  );
  if (upcomingConfirmed) return upcomingConfirmed;

  const upcomingAny = sorted.find(
    (s) => s.status_hari_h !== "Selesai" && (s.tanggal_kegiatan || "") >= APP_TODAY_ISO
  );
  if (upcomingAny) return upcomingAny;

  return sorted[sorted.length - 1];
}

export function getChildOptionsForUser(toddlers = [], user) {
  const userToddlers = toddlers.filter((t) => t.id_ibu === user?.id_pengguna);
  if (userToddlers.length > 0) return userToddlers;
  return [
    {
      id_balita: 0,
      nama_balita: "Memuat data balita...",
      nik: "",
      tanggal_lahir: "",
      jenis_kelamin: "L",
    },
  ];
}

export function resolveActiveChild(childOptions, selectedChildId) {
  return (
    childOptions.find((c) => c.id_balita === Number(selectedChildId)) || childOptions[0]
  );
}

export function getGrowthTimelineForChild(growthRecords = [], schedules = [], childId) {
  const scheduleMap = new Map(schedules.map((s) => [s.id_jadwal, s]));
  const enriched = growthRecords
    .filter((g) => g.id_balita === childId)
    .map((g) => {
      const sch = scheduleMap.get(g.id_jadwal);
      return {
        ...g,
        schedule: sch || null,
        tanggal_kegiatan: sch?.tanggal_kegiatan || "",
        tanggal_label: sch?.tanggal_label || (sch?.tanggal_kegiatan ? getDateBadgeParts(sch.tanggal_kegiatan).fullDate : "-"),
      };
    })
    .sort((a, b) => (a.tanggal_kegiatan || "").localeCompare(b.tanggal_kegiatan || ""));

  const measuredAsc = enriched.filter(
    (g) => g.status_presensi !== "Absen" && g.berat_badan_kg
  );
  const latestMeasured =
    measuredAsc.length > 0 ? measuredAsc[measuredAsc.length - 1] : null;
  const attendedCount = enriched.filter(
    (g) => g.status_presensi === "Hadir" || g.status_presensi === "Susulan"
  ).length;
  const absentCount = enriched.filter((g) => g.status_presensi === "Absen").length;
  const recordedCount = enriched.length;
  const remainingSchedules = Math.max(0, schedules.length - recordedCount);
  const attendanceRate =
    recordedCount > 0 ? Math.round((attendedCount / recordedCount) * 100) : 0;

  return {
    recordsAsc: enriched,
    recordsDesc: [...enriched].reverse(),
    measuredAsc,
    latestMeasured,
    attendedCount,
    absentCount,
    recordedCount,
    remainingSchedules,
    attendanceRate,
  };
}

export function getLatestGrowthForChild(growthRecords = [], childId, schedules = []) {
  if (schedules.length > 0) {
    return getGrowthTimelineForChild(growthRecords, schedules, childId).latestMeasured;
  }
  const matches = growthRecords.filter(
    (g) => g.id_balita === childId && g.status_presensi !== "Absen" && g.berat_badan_kg
  );
  return matches.length > 0 ? matches[matches.length - 1] : null;
}

export function buildSparklineCoords(measuredAsc = [], width = 320, height = 58) {
  const valid = measuredAsc
    .map((r) => parseFloat(r.berat_badan_kg))
    .filter((n) => !Number.isNaN(n) && n > 0);

  if (valid.length === 0) {
    return [];
  }

  const padX = 24;
  const padY = 12;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  if (valid.length === 1) {
    return [
      { x: padX, y: Math.round(height * 0.65), val: valid[0] },
      { x: width - padX, y: Math.round(height * 0.35), val: valid[0] },
    ];
  }

  const minVal = Math.min(...valid);
  const maxVal = Math.max(...valid);
  const span = Math.max(0.5, maxVal - minVal);

  return valid.map((val, idx) => {
    const x = Math.round(padX + (idx / (valid.length - 1)) * usableW);
    const norm = (val - minVal) / span;
    const y = Math.round(height - padY - norm * usableH);
    return { x, y, val };
  });
}

export function buildKmsChartPoints(measuredAsc = [], child, mode = "bb") {
  const points = measuredAsc
    .map((r) => {
      const valNum = parseFloat(mode === "bb" ? r.berat_badan_kg : r.tinggi_badan_cm);
      if (Number.isNaN(valNum) || valNum <= 0) return null;
      const ageMonths = calculateAgeMonths(
        child?.tanggal_lahir,
        r.tanggal_kegiatan || APP_TODAY_ISO
      );
      return {
        ageMonths,
        valNum,
        dateLabel: r.tanggal_kegiatan ? formatShortDateIndo(r.tanggal_kegiatan) : "-",
        statusGizi: r.status_gizi || "-",
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.ageMonths - b.ageMonths);

  const minY = mode === "bb" ? 4 : 50;
  const maxY = mode === "bb" ? 14 : 90;

  return points.map((pt, idx) => {
    const clampedAge = Math.min(22, Math.max(0, pt.ageMonths));
    const x = Math.round(55 + (clampedAge / 22) * (748 - 55));
    const clampedVal = Math.min(maxY, Math.max(minY, pt.valNum));
    const y = Math.round(200 - ((clampedVal - minY) / (maxY - minY)) * 160);

    let delta = "Tercatat";
    if (idx > 0) {
      const diff = pt.valNum - points[idx - 1].valNum;
      if (mode === "bb") {
        const gr = Math.round(diff * 1000);
        delta = `${gr >= 0 ? "+" : ""}${gr} gr`;
      } else {
        delta = `${diff >= 0 ? "+" : ""}${diff.toFixed(1)} cm`;
      }
    }

    return {
      age: `${pt.ageMonths} bln`,
      ageMonths: pt.ageMonths,
      val: mode === "bb" ? `${pt.valNum.toFixed(1)} kg` : `${pt.valNum.toFixed(1)} cm`,
      delta,
      dateLabel: pt.dateLabel,
      x,
      y,
    };
  });
}

export function buildAttendanceYearLog(growthRecords = [], schedules = [], childId, year = 2026) {
  const scheduleMap = new Map(schedules.map((s) => [s.id_jadwal, s]));
  const monthStatus = new Map();

  for (const g of growthRecords) {
    if (g.id_balita !== childId) continue;
    const sch = scheduleMap.get(g.id_jadwal);
    if (!sch?.tanggal_kegiatan) continue;
    const [yStr, mStr] = sch.tanggal_kegiatan.split("-");
    if (Number(yStr) !== year) continue;
    const mIdx = Number(mStr) - 1;
    monthStatus.set(mIdx, g.status_presensi);
  }

  return MONTH_TITLE_ID.map((month, idx) => {
    const status = monthStatus.get(idx);
    if (status === "Hadir") {
      return { month, status: "hadir", icon: "check", text: "Hadir" };
    }
    if (status === "Susulan") {
      return { month, status: "susulan", symbol: "!", text: "Susulan" };
    }
    if (status === "Absen") {
      return { month, status: "absen", symbol: "-", text: "Absen" };
    }
    return { month, status: "belum", symbol: "•", text: "Belum" };
  });
}

export function buildNotifications({ isKader, schedules = [], toddlers = [], growthRecords = [] }) {
  const items = [];
  const nextConfirmed = getNextConfirmedSchedule(schedules);
  const unconfirmed = schedules.filter((s) => s.status_penetapan !== "Dikonfirmasi");

  if (isKader) {
    if (nextConfirmed) {
      items.push({
        id: `kader-sch-${nextConfirmed.id_jadwal}`,
        title: `${nextConfirmed.nama_kegiatan} (${nextConfirmed.status_hari_h})`,
        desc:
          nextConfirmed.status_hari_h === "Ditunda" && nextConfirmed.perkiraan_buka_baru
            ? `Ditunda ke ${nextConfirmed.perkiraan_buka_baru} WIB • ${nextConfirmed.keterangan_status || nextConfirmed.nama_lokasi}.`
            : `${nextConfirmed.tanggal_label} pukul ${nextConfirmed.waktu_mulai} WIB • ${nextConfirmed.nama_lokasi}.`,
      });

      const recorded = growthRecords.filter((g) => g.id_jadwal === nextConfirmed.id_jadwal).length;
      const waiting = Math.max(0, toddlers.length - recorded);
      if (waiting > 0) {
        items.push({
          id: "kader-waiting",
          title: `${waiting} Balita Menunggu Dicatat`,
          desc: `Progres layanan saat ini ${recorded} dari ${toddlers.length} balita terdaftar.`,
        });
      }
    }

    if (unconfirmed.length > 0) {
      items.push({
        id: "kader-unconfirmed",
        title: `${unconfirmed.length} Jadwal Prediksi Menunggu Konfirmasi`,
        desc: `${unconfirmed[0].nama_kegiatan} (${unconfirmed[0].tanggal_label}) belum dikonfirmasi fix.`,
      });
    }
  } else {
    if (nextConfirmed) {
      if (nextConfirmed.status_hari_h === "Dibuka") {
        items.push({
          id: `ibu-open-${nextConfirmed.id_jadwal}`,
          title: "Posyandu Sedang Dibuka!",
          desc: `${nextConfirmed.nama_kegiatan} berlangsung di ${nextConfirmed.nama_lokasi}.`,
        });
      } else if (nextConfirmed.status_hari_h === "Ditunda") {
        items.push({
          id: `ibu-delay-${nextConfirmed.id_jadwal}`,
          title: `Posyandu Ditunda${nextConfirmed.perkiraan_buka_baru ? ` ke ${nextConfirmed.perkiraan_buka_baru} WIB` : ""}`,
          desc:
            nextConfirmed.keterangan_status ||
            `${nextConfirmed.nama_kegiatan} • ${nextConfirmed.nama_lokasi}.`,
        });
      } else if (nextConfirmed.status_hari_h === "Selesai") {
        items.push({
          id: `ibu-done-${nextConfirmed.id_jadwal}`,
          title: "Sesi Posyandu Telah Selesai",
          desc: `Cek hasil penimbangan terbaru di menu Data Balita.`,
        });
      } else {
        const countdown = getCountdownLabel(nextConfirmed.tanggal_kegiatan);
        items.push({
          id: `ibu-next-${nextConfirmed.id_jadwal}`,
          title: `${countdown === "Hari ini" ? "Hari Ini Posyandu!" : `${countdown} Menuju Posyandu!`}`,
          desc: `${nextConfirmed.tanggal_label} • ${nextConfirmed.nama_lokasi}.`,
        });
      }

      if (nextConfirmed.sesi?.length > 0) {
        items.push({
          id: `ibu-sesi-${nextConfirmed.id_jadwal}`,
          title: `${nextConfirmed.sesi.length} Rekomendasi Sesi Tersedia`,
          desc: `Sesi pertama mulai pukul ${nextConfirmed.sesi[0].jam_mulai} WIB. Siapkan Buku KIA/KMS fisik.`,
        });
      }
    }
  }

  return items;
}
