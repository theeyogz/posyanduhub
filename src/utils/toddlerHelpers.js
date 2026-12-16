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
      monthShort: "---",
      monthTitle: "-",
      monthLong: "-",
      day: "--",
      year: String(new Date().getFullYear()),
      weekday: "-",
      shortTitle: "Belum dijadwalkan",
      monthYear: "Belum dijadwalkan",
      fullDate: "Belum dijadwalkan",
      dayMonth: "-",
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

export function getSharedScheduleSessions(schedules = [], targetSchedule = null) {
  if (targetSchedule?.sesi?.length > 0) return targetSchedule.sesi;
  const withSessions = schedules.find((s) => Array.isArray(s.sesi) && s.sesi.length > 0);
  return withSessions?.sesi || [];
}

export function buildGoogleCalendarUrl({
  title = "Kegiatan Posyandu RW 03",
  dateIso,
  startTime = "08:00",
  endTime = "11:00",
  location = "Balai Pertemuan RW 03",
  details = "",
}) {
  const cleanDate = (dateIso || APP_TODAY_ISO).replace(/-/g, "");
  const formatTimeToken = (t, fallback) => {
    const cleaned = String(t || fallback)
      .replace(".", ":")
      .trim();
    const [hh = "08", mm = "00"] = cleaned.split(":");
    return `${hh.padStart(2, "0")}${mm.padStart(2, "0")}00`;
  };

  const startToken = `${cleanDate}T${formatTimeToken(startTime, "08:00")}`;
  const endToken = `${cleanDate}T${formatTimeToken(endTime, "11:00")}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${startToken}/${endToken}`,
    ctz: "Asia/Jakarta",
    location,
    details:
      details ||
      "Jangan lupa membawa Buku KIA / KMS fisik untuk penimbangan dan pemantauan tumbuh kembang balita di Posyandu RW 03.",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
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

// Kurva referensi WHO / Permenkes RI No. 2 Tahun 2020 [usiaBln, -2SD, -1SD, Median, +1SD, +2SD]
const WHO_CURVES = {
  bb: {
    L: [
      [0, 2.5, 2.9, 3.3, 3.9, 4.4],
      [3, 5.0, 5.7, 6.4, 7.2, 8.0],
      [6, 6.4, 7.1, 7.9, 8.8, 9.8],
      [9, 7.1, 8.0, 8.9, 9.9, 11.0],
      [12, 7.7, 8.6, 9.6, 10.8, 12.0],
      [18, 8.8, 9.8, 10.9, 12.2, 13.7],
      [24, 9.7, 10.8, 12.2, 13.6, 15.3],
      [36, 11.3, 12.7, 14.3, 16.2, 18.3],
      [48, 12.7, 14.4, 16.3, 18.6, 21.2],
      [60, 14.1, 16.0, 18.3, 21.0, 24.2],
    ],
    P: [
      [0, 2.4, 2.8, 3.2, 3.7, 4.2],
      [3, 4.5, 5.2, 5.8, 6.6, 7.5],
      [6, 5.7, 6.5, 7.3, 8.2, 9.3],
      [9, 6.5, 7.3, 8.2, 9.3, 10.5],
      [12, 7.0, 7.9, 8.9, 10.1, 11.5],
      [18, 8.1, 9.1, 10.2, 11.6, 13.2],
      [24, 9.0, 10.2, 11.5, 13.0, 14.8],
      [36, 10.8, 12.2, 13.9, 15.8, 18.1],
      [48, 12.3, 14.0, 16.1, 18.5, 21.5],
      [60, 13.7, 15.8, 18.2, 21.2, 24.9],
    ],
  },
  tb: {
    L: [
      [0, 46.1, 48.0, 49.9, 51.8, 53.7],
      [3, 57.3, 59.4, 61.4, 63.5, 65.5],
      [6, 63.3, 65.5, 67.6, 69.8, 71.9],
      [9, 67.5, 69.7, 72.0, 74.2, 76.5],
      [12, 71.0, 73.4, 75.7, 78.1, 80.5],
      [18, 76.9, 79.6, 82.3, 85.0, 87.7],
      [24, 81.7, 84.8, 87.8, 90.9, 93.9],
      [36, 88.7, 92.4, 96.1, 99.8, 103.5],
      [48, 94.9, 99.1, 103.3, 107.5, 111.7],
      [60, 100.7, 105.3, 110.0, 114.6, 119.2],
    ],
    P: [
      [0, 45.4, 47.3, 49.1, 51.0, 52.9],
      [3, 55.6, 57.7, 59.8, 61.9, 64.0],
      [6, 61.2, 63.5, 65.7, 68.0, 70.3],
      [9, 65.3, 67.7, 70.1, 72.6, 75.0],
      [12, 68.9, 71.4, 74.0, 76.6, 79.2],
      [18, 74.9, 77.8, 80.7, 83.6, 86.5],
      [24, 80.0, 83.2, 86.4, 89.6, 92.9],
      [36, 87.4, 91.2, 95.1, 98.9, 102.7],
      [48, 94.1, 98.4, 102.7, 107.0, 111.3],
      [60, 99.9, 104.7, 109.4, 114.2, 118.9],
    ],
  },
};

function interpolateWhoAtAge(table, age) {
  if (age <= table[0][0]) return table[0].slice(1);
  const last = table[table.length - 1];
  if (age >= last[0]) return last.slice(1);
  for (let i = 0; i < table.length - 1; i += 1) {
    const a = table[i];
    const b = table[i + 1];
    if (age >= a[0] && age <= b[0]) {
      const ratio = (age - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((val, idx) => val + ratio * (b[idx + 1] - val));
    }
  }
  return last.slice(1);
}

export function buildKmsChartModel(measuredAsc = [], child, mode = "bb") {
  const rawPoints = measuredAsc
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

  const currentAge = calculateAgeMonths(child?.tanggal_lahir);
  const maxPointAge = rawPoints.length > 0 ? rawPoints[rawPoints.length - 1].ageMonths : 0;
  const minPointAge = rawPoints.length > 0 ? rawPoints[0].ageMonths : currentAge;
  const highestAge = Math.max(currentAge, maxPointAge);

  let minAge = 0;
  let maxAge = 24;
  let ageStep = 2;
  let minY = mode === "bb" ? 2 : 45;
  let maxY = mode === "bb" ? 17 : 95;
  let rangeTitle = "0–24 Bulan";

  if (highestAge > 24) {
    if (minPointAge >= 24) {
      minAge = 24;
      maxAge = 60;
      ageStep = 3;
      minY = mode === "bb" ? 8 : 75;
      maxY = mode === "bb" ? 28 : 125;
      rangeTitle = "24–60 Bulan";
    } else {
      minAge = 0;
      maxAge = 60;
      ageStep = 6;
      minY = mode === "bb" ? 2 : 45;
      maxY = mode === "bb" ? 27 : 120;
      rangeTitle = "0–60 Bulan";
    }
  }

  // Sesuaikan batas Y jika ada data pengukuran yang melampaui rentang default
  if (rawPoints.length > 0) {
    const maxDataVal = Math.max(...rawPoints.map((p) => p.valNum));
    const minDataVal = Math.min(...rawPoints.map((p) => p.valNum));
    if (maxDataVal > maxY) maxY = Math.ceil(maxDataVal / 5) * 5;
    if (minDataVal < minY) minY = Math.max(0, Math.floor(minDataVal / 5) * 5);
  }

  const plotLeft = 55;
  const plotRight = 785;
  const plotTop = 40;
  const plotBottom = 200;

  const toX = (age) => {
    const clamped = Math.min(maxAge, Math.max(minAge, age));
    return Math.round(plotLeft + ((clamped - minAge) / (maxAge - minAge)) * (plotRight - plotLeft));
  };

  const toY = (val) => {
    const clamped = Math.min(maxY, Math.max(minY, val));
    return Math.round(plotBottom - ((clamped - minY) / (maxY - minY)) * (plotBottom - plotTop));
  };

  const genderKey = child?.jenis_kelamin === "P" ? "P" : "L";
  const curveTable = WHO_CURVES[mode === "tb" ? "tb" : "bb"][genderKey];
  const sampleCount = 16;
  const samples = Array.from({ length: sampleCount + 1 }, (_, i) => {
    const age = minAge + (i / sampleCount) * (maxAge - minAge);
    const [m2, m1, med, p1, p2] = interpolateWhoAtAge(curveTable, age);
    return {
      x: toX(age),
      yM2: toY(m2),
      yM1: toY(m1),
      yMed: toY(med),
      yP1: toY(p1),
      yP2: toY(p2),
    };
  });

  const buildBandPath = (upperKey, lowerKey) => {
    const upper = samples
      .map((s, idx) => `${idx === 0 ? "M" : "L"}${s.x} ${s[upperKey]}`)
      .join(" ");
    const lower = [...samples]
      .reverse()
      .map((s) => `L${s.x} ${s[lowerKey]}`)
      .join(" ");
    return `${upper} ${lower} Z`;
  };

  const warnPath = (() => {
    const upper = samples
      .map((s, idx) => `${idx === 0 ? "M" : "L"}${s.x} ${s.yM2}`)
      .join(" ");
    return `${upper} L${plotRight} ${plotBottom} L${plotLeft} ${plotBottom} Z`;
  })();

  const outerGreenPath = buildBandPath("yP2", "yM2");
  const innerGreenPath = buildBandPath("yP1", "yM1");
  const medianPath = samples
    .map((s, idx) => `${idx === 0 ? "M" : "L"}${s.x} ${s.yMed}`)
    .join(" ");

  const xTicks = [];
  for (let age = minAge; age <= maxAge; age += ageStep) {
    xTicks.push({ label: `${age} bln`, x: toX(age) });
  }

  const yLines = [40, 72, 104, 136, 168, 200];
  const yTicks = yLines.map((y, idx) => {
    const val = maxY - (idx / (yLines.length - 1)) * (maxY - minY);
    const rounded = Number.isInteger(val) ? val : Number(val.toFixed(1));
    return {
      y,
      label: mode === "bb" ? `${rounded} kg` : `${rounded} cm`,
    };
  });

  const points = rawPoints.map((pt, idx) => {
    let delta = "Tercatat";
    if (idx > 0) {
      const diff = pt.valNum - rawPoints[idx - 1].valNum;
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
      x: toX(pt.ageMonths),
      y: toY(pt.valNum),
    };
  });

  return {
    points,
    xTicks,
    yTicks,
    bands: {
      warnPath,
      outerGreenPath,
      innerGreenPath,
      medianPath,
    },
    rangeLabel: `KMS ${rangeTitle} (${genderKey === "P" ? "Perempuan" : "Laki-laki"})`,
  };
}

export function buildKmsChartPoints(measuredAsc = [], child, mode = "bb") {
  return buildKmsChartModel(measuredAsc, child, mode).points;
}

export function buildAttendanceYearLog(
  growthRecords = [],
  schedules = [],
  childId,
  year = new Date().getFullYear()
) {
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
