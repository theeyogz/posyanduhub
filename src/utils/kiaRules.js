// Rule Engine Buku KIA Cetakan 2025 & Pedoman Kemenkes RI
// Sumber: Buku KIA 2025, Permenkes No. 21/2015 (Vit A), No. 15/2017 (POPM Cacingan),
// No. 12/2017 (Imunisasi), No. 2/2020 (Standar Antropometri), Juknis PMT Pangan Lokal.

export const KIA_VACCINE_SCHEDULE = [
  { id: "hb0", name: "Hepatitis B (HB-0)", ageMonth: 0, keywords: ["hb-0", "hepatitis b"] },
  { id: "bcg", name: "BCG", ageMonth: 1, keywords: ["bcg"] },
  { id: "opv1", name: "Polio Tetes 1 (OPV 1)", ageMonth: 1, keywords: ["opv 1", "polio tetes 1"] },
  { id: "dpt1", name: "DPT-HB-Hib 1", ageMonth: 2, keywords: ["dpt-hb-hib 1"] },
  { id: "opv2", name: "Polio Tetes 2 (OPV 2)", ageMonth: 2, keywords: ["opv 2", "polio tetes 2"] },
  { id: "pcv1", name: "PCV 1", ageMonth: 2, keywords: ["pcv 1"] },
  { id: "rv1", name: "Rotavirus 1 (RV 1)", ageMonth: 2, maxAgeMonth: 6, keywords: ["rv 1", "rotavirus 1"] },
  { id: "dpt2", name: "DPT-HB-Hib 2", ageMonth: 3, keywords: ["dpt-hb-hib 2"] },
  { id: "opv3", name: "Polio Tetes 3 (OPV 3)", ageMonth: 3, keywords: ["opv 3", "polio tetes 3"] },
  { id: "pcv2", name: "PCV 2", ageMonth: 3, keywords: ["pcv 2"] },
  { id: "rv2", name: "Rotavirus 2 (RV 2)", ageMonth: 3, maxAgeMonth: 6, keywords: ["rv 2", "rotavirus 2"] },
  { id: "dpt3", name: "DPT-HB-Hib 3", ageMonth: 4, keywords: ["dpt-hb-hib 3"] },
  { id: "opv4", name: "Polio Tetes 4 (OPV 4)", ageMonth: 4, keywords: ["opv 4", "polio tetes 4"] },
  { id: "ipv1", name: "Polio Suntik 1 (IPV 1)", ageMonth: 4, keywords: ["ipv 1", "polio suntik 1", "polio suntik (ipv 1)"] },
  { id: "rv3", name: "Rotavirus 3 (RV 3)", ageMonth: 4, maxAgeMonth: 6, keywords: ["rv 3", "rotavirus 3"] },
  { id: "mr1", name: "Campak-Rubela 1 (MR 1)", ageMonth: 9, keywords: ["mr 1", "campak-rubella (mr 1)", "campak-rubela 1"] },
  { id: "ipv2", name: "Polio Suntik 2 (IPV 2)", ageMonth: 9, keywords: ["ipv 2", "polio suntik 2"] },
  { id: "je", name: "Japanese Encephalitis (JE)", ageMonth: 10, endemicOnly: true, keywords: ["japanese encephalitis", "(je)"] },
  { id: "pcv3", name: "PCV 3", ageMonth: 12, keywords: ["pcv 3"] },
  { id: "dpt4", name: "DPT-HB-Hib 4 (Lanjutan)", ageMonth: 18, keywords: ["dpt-hb-hib 4", "dpt-hb-hib lanjutan"] },
  { id: "mr2", name: "Campak-Rubela 2 (MR Lanjutan)", ageMonth: 18, keywords: ["mr 2", "mr lanjutan", "campak-rubella lanjutan"] },
];

export const MASTER_IMUNISASI_KIA_2025 = [
  ...KIA_VACCINE_SCHEDULE.map((v) => v.name),
  "Vitamin A Kapsul Biru (100.000 IU)",
  "Vitamin A Kapsul Merah (200.000 IU)",
];

function getScheduleMonthNumber(scheduleIsoDate) {
  if (!scheduleIsoDate || !/^\d{4}-\d{2}/.test(scheduleIsoDate)) {
    return new Date().getMonth() + 1;
  }
  return Number(scheduleIsoDate.split("-")[1]);
}

export function isVitaminAMonth(scheduleIsoDate) {
  const m = getScheduleMonthNumber(scheduleIsoDate);
  return m === 2 || m === 8;
}

export function getNextVitaminAMonthLabel(scheduleIsoDate) {
  const m = getScheduleMonthNumber(scheduleIsoDate);
  if (m < 2) return "Februari";
  if (m === 2) return "Februari (Bulan Ini)";
  if (m < 8) return "Agustus";
  if (m === 8) return "Agustus (Bulan Ini)";
  return "Februari tahun depan";
}

function isVaccineRecorded(vaccineDef, recordedList = []) {
  return recordedList.some((item) => {
    const label = String(item.nama_imunisasi || item.vaksin || "").toLowerCase();
    return vaccineDef.keywords.some((kw) => label.includes(kw));
  });
}

export function getVaccineGuidanceForChild(ageMonths, childImmunizations = []) {
  const coreVaccines = KIA_VACCINE_SCHEDULE.filter((v) => !v.endemicOnly);

  const dueNow = coreVaccines.filter(
    (v) =>
      v.ageMonth === ageMonths &&
      (v.maxAgeMonth === undefined || ageMonths <= v.maxAgeMonth) &&
      !isVaccineRecorded(v, childImmunizations)
  );

  const catchUp = coreVaccines.filter(
    (v) =>
      v.ageMonth < ageMonths &&
      (v.maxAgeMonth === undefined || ageMonths <= v.maxAgeMonth) &&
      !isVaccineRecorded(v, childImmunizations)
  );

  const upcoming = coreVaccines.filter(
    (v) => v.ageMonth > ageMonths && !isVaccineRecorded(v, childImmunizations)
  );

  const nextUpcomingAge = upcoming.length > 0 ? upcoming[0].ageMonth : null;
  const nextUpcomingList =
    nextUpcomingAge !== null ? upcoming.filter((v) => v.ageMonth === nextUpcomingAge) : [];

  return {
    dueNow,
    catchUp,
    nextUpcomingAge,
    nextUpcomingList,
    hasActionNeeded: dueNow.length > 0 || catchUp.length > 0,
  };
}

export function getChildChecklistTemplate({
  ageMonths,
  latestGrowth = null,
  childImmunizations = [],
}) {
  const isExclusiveBreastfeeding = ageMonths < 6;
  const needsRecoveryPmt = latestGrowth?.status_gizi === "Tidak naik";
  const vaccineGuide = getVaccineGuidanceForChild(ageMonths, childImmunizations);

  const items = [
    {
      id: "kia",
      label: "Buku KIA / KMS Fisik",
      desc: "Wajib dibawa untuk pencatatan tumbuh kembang & imunisasi.",
      badge: "Wajib",
      tagTone: "is-plum",
      defaultChecked: false,
    },
    {
      id: "kk",
      label: "Fotokopi KK / Kartu NIK Anak",
      desc: vaccineGuide.hasActionNeeded
        ? "Untuk verifikasi pencatatan jadwal imunisasi anak."
        : "Untuk verifikasi identitas & riwayat layanan posyandu.",
      badge: vaccineGuide.hasActionNeeded ? "Imunisasi" : "Administrasi",
      tagTone: vaccineGuide.hasActionNeeded ? "is-yellow" : "is-slate",
      defaultChecked: false,
    },
  ];

  if (isExclusiveBreastfeeding) {
    items.push({
      id: "selimut",
      label: "Kain Bedong / Selimut Bayi",
      desc: "Bayi 0–5 bulan ASI Eksklusif belum memerlukan wadah PMT.",
      badge: "Bayi 0–5 Bln",
      tagTone: "is-blue",
      defaultChecked: false,
    });
  } else {
    items.push({
      id: "wadah",
      label: "Wadah Makan Bersih & Sendok PMT",
      desc: needsRecoveryPmt
        ? "Untuk PMT Pemulihan Pangan Lokal (status KMS Tidak Naik)."
        : "Untuk pembagian PMT Penyuluhan Posyandu.",
      badge: needsRecoveryPmt ? "PMT Pemulihan" : "PMT 6–59 Bln",
      tagTone: needsRecoveryPmt ? "is-yellow" : "is-green",
      defaultChecked: false,
    });
  }

  return items;
}

export function getChildSupplementBanner({ ageMonths, scheduleIsoDate }) {
  const isVitMonth = isVitaminAMonth(scheduleIsoDate);
  const nextMonthLabel = getNextVitaminAMonthLabel(scheduleIsoDate);

  if (ageMonths < 6) {
    return {
      title: "ASI Eksklusif (0–5 Bulan)",
      badge: "Belum Jadwal Vit A",
      badgeTone: "is-blue",
      desc: "Vitamin A dimulai usia 6 bulan, Obat Cacing mulai 12 bulan.",
      bgColor: "#eff6ff",
      borderColor: "#bfdbfe",
      iconBg: "#3b82f6",
      iconColor: "#ffffff",
      textColor: "#1e3a8a",
      icon: "droplet",
    };
  }

  if (ageMonths < 12) {
    return {
      title: isVitMonth
        ? "Vitamin A Biru (100.000 IU)"
        : "Info Vitamin A Biru (100.000 IU)",
      badge: isVitMonth ? "Bulan Ini" : `Jadwal: ${nextMonthLabel}`,
      badgeTone: "is-yellow",
      desc: isVitMonth
        ? "Diberikan 1× pada Bulan Vitamin A (Februari/Agustus)."
        : "Diberikan pada Bulan Vitamin A berikutnya (Februari/Agustus).",
      bgColor: "#fefce8",
      borderColor: "#fde68a",
      iconBg: "#facc15",
      iconColor: "#3b0d32",
      textColor: "#78350f",
      icon: "pill",
    };
  }

  const wormDose = ageMonths < 24 ? "½ tablet (200 mg)" : "1 tablet (400 mg)";
  return {
    title: "Vitamin A Merah (200.000 IU) & Obat Cacing",
    badge: isVitMonth ? "Bulan Ini" : "Februari & Agustus",
    badgeTone: "is-yellow",
    desc: isVitMonth
      ? `Kapsul Merah & Albendazole ${wormDose} sesuai jadwal Puskesmas.`
      : `Jadwal berikutnya (${nextMonthLabel}): Kapsul Merah & Albendazole ${wormDose}.`,
    bgColor: "#fefce8",
    borderColor: "#fde68a",
    iconBg: "#facc15",
    iconColor: "#3b0d32",
    textColor: "#78350f",
    icon: "pill",
  };
}

export function getChildAgendaItems({
  ageMonths,
  latestGrowth = null,
  childImmunizations = [],
}) {
  const needsRecoveryPmt = latestGrowth?.status_gizi === "Tidak naik";
  const vaccineGuide = getVaccineGuidanceForChild(ageMonths, childImmunizations);

  // 1. Antropometri, LiLA & KMS (Rutin Setiap Bulan)
  const anthropometryItem = {
    title: "Antropometri & KMS",
    desc:
      ageMonths < 24
        ? "Timbang BB, ukur panjang badan (PB), lingkar kepala, dan LiLA."
        : "Timbang BB, ukur tinggi badan (TB), lingkar kepala, dan LiLA.",
    icon: "ruler",
    tone: "is-lavender",
  };

  // 2. Gizi: ASI Eksklusif / MPASI / PMT
  let nutritionItem;
  if (ageMonths < 6) {
    nutritionItem = {
      title: "ASI Eksklusif",
      desc: "Fokus ASI hingga 6 bulan, belum menerima MPASI/PMT padat.",
      icon: "utensils",
      tone: "is-sky",
    };
  } else if (ageMonths < 12) {
    nutritionItem = {
      title: needsRecoveryPmt ? "MPASI & PMT Pemulihan" : "MPASI & PMT Penyuluhan",
      desc: needsRecoveryPmt
        ? "Prioritas PMT Pemulihan Pangan Lokal & konseling gizi."
        : "MPASI bertahap kaya protein hewani, lanjut ASI, dan PMT.",
      icon: "utensils",
      tone: "is-sky",
    };
  } else {
    nutritionItem = {
      title: needsRecoveryPmt ? "Gizi & PMT Pemulihan" : "Makanan Keluarga & PMT",
      desc: needsRecoveryPmt
        ? "Prioritas PMT Pemulihan Pangan Lokal & evaluasi BB di KMS."
        : ageMonths <= 24
        ? "Menu keluarga kaya protein hewani, lanjut ASI hingga 24 bln & PMT."
        : "Menu keluarga beragam kaya protein hewani & PMT Penyuluhan.",
      icon: "utensils",
      tone: "is-sky",
    };
  }

  // 3. Imunisasi Dasar / Lanjutan / Catch-up
  let immunizationItem;
  if (vaccineGuide.dueNow.length > 0) {
    const names = vaccineGuide.dueNow.map((v) => v.name).join(", ");
    immunizationItem = {
      title: `Imunisasi Usia ${ageMonths} Bulan`,
      desc: `Jadwal bulan ini: ${names}.`,
      icon: "syringe",
      tone: "is-rose",
    };
  } else if (vaccineGuide.catchUp.length > 0) {
    const preview = vaccineGuide.catchUp
      .slice(0, 2)
      .map((v) => v.name)
      .join(", ");
    const extraCount = vaccineGuide.catchUp.length - 2;
    immunizationItem = {
      title: "Imunisasi Kejar",
      desc: `Belum tercatat: ${preview}${extraCount > 0 ? ` (+${extraCount} lainnya)` : ""}.`,
      icon: "clipboard-check",
      tone: "is-rose",
    };
  } else if (vaccineGuide.nextUpcomingList.length > 0) {
    const nextNames = vaccineGuide.nextUpcomingList.map((v) => v.name).join(" & ");
    immunizationItem = {
      title: `Imunisasi Usia ${vaccineGuide.nextUpcomingAge} Bulan`,
      desc: `Jadwal berikutnya: ${nextNames}.`,
      icon: "clipboard-check",
      tone: "is-rose",
    };
  } else {
    immunizationItem = {
      title: "Imunisasi Utama Lengkap",
      desc: "Seluruh jadwal imunisasi utama balita sudah tercatat.",
      icon: "shield",
      tone: "is-rose",
    };
  }

  return [anthropometryItem, nutritionItem, immunizationItem];
}

export function getChildSupplementCards({
  ageMonths,
  scheduleIsoDate,
  timelineRecords = [],
  childImmunizations = [],
}) {
  const allActionText = timelineRecords
    .map((r) => (r.tindakan_layanan || "").toLowerCase())
    .join(" ");
  const allImmText = childImmunizations
    .map((i) => (i.vaksin || i.nama_imunisasi || "").toLowerCase())
    .join(" ");
  const isVitMonth = isVitaminAMonth(scheduleIsoDate);
  const nextVitLabel = getNextVitaminAMonthLabel(scheduleIsoDate);

  const cards = [];

  // 1. Vitamin A (mulai 6 bulan)
  if (ageMonths < 6) {
    cards.push({
      id: "asi-eksklusif",
      title: "ASI Eksklusif (0–5 Bulan)",
      statusText: "Aktif",
      statusTone: "is-blue",
      icon: "droplet",
      iconBg: "#dbeafe",
      iconColor: "#1d4ed8",
      desc: "Vitamin A mulai usia 6 bulan; Obat Cacing mulai 12 bulan.",
      upcoming: false,
    });
  } else {
    const hasVitA = allActionText.includes("vitamin a") || allImmText.includes("vitamin a");
    const isRed = ageMonths >= 12;
    cards.push({
      id: "vit-a",
      title: isRed ? "Vitamin A Merah (200.000 IU)" : "Vitamin A Biru (100.000 IU)",
      statusText: hasVitA ? "Selesai" : isVitMonth ? "Bulan Ini" : `Jadwal ${nextVitLabel}`,
      statusTone: hasVitA ? "is-green" : isVitMonth ? "is-yellow" : "is-plum",
      done: hasVitA,
      icon: "pill",
      iconBg: isRed ? "#fee2e2" : "#dbeafe",
      iconColor: isRed ? "#b91c1c" : "#1d4ed8",
      desc: hasVitA
        ? "Vitamin A sudah tercatat oleh kader."
        : isRed
        ? "Jadwal rutin 2× setahun (Februari & Agustus)."
        : "Diberikan 1× pada Februari atau Agustus.",
      upcoming: !hasVitA && !isVitMonth,
    });
  }

  // 2. Obat Cacing / Albendazole (mulai 12 bulan)
  if (ageMonths >= 12) {
    const hasWorm = allActionText.includes("obat cacing");
    const doseLabel = ageMonths < 24 ? "½ tablet (200 mg)" : "1 tablet (400 mg)";
    cards.push({
      id: "obat-cacing",
      title: `Obat Cacing (${doseLabel})`,
      statusText: hasWorm ? "Selesai" : isVitMonth ? "Bulan Ini" : "Feb / Agu",
      statusTone: hasWorm ? "is-green" : isVitMonth ? "is-yellow" : "is-plum",
      done: hasWorm,
      icon: "droplet",
      iconBg: "#dcfce7",
      iconColor: "#15803d",
      desc: hasWorm
        ? "Pemberian Albendazole sudah tercatat oleh kader."
        : "Diberikan 1–2× setahun pada Februari / Agustus.",
      upcoming: !hasWorm && !isVitMonth,
    });
  }

  // 3. Imunisasi Penting Sesuai Tahap Usia (otomatis cek riwayat_imunisasi di Neon)
  const vaccineGuide = getVaccineGuidanceForChild(ageMonths, childImmunizations);

  if (vaccineGuide.dueNow.length > 0) {
    const dueNames = vaccineGuide.dueNow.map((v) => v.name).join(", ");
    cards.push({
      id: "imunisasi-due",
      title: `Imunisasi Usia ${ageMonths} Bulan`,
      statusText: "Jatuh Tempo",
      statusTone: "is-yellow",
      done: false,
      icon: "syringe",
      iconBg: "var(--plum-primary)",
      iconColor: "#ffffff",
      desc: `Jadwal bulan ini: ${dueNames}.`,
      upcoming: true,
    });
  } else if (vaccineGuide.catchUp.length > 0) {
    const catchNames = vaccineGuide.catchUp
      .slice(0, 3)
      .map((v) => v.name)
      .join(", ");
    const extra = vaccineGuide.catchUp.length - 3;
    cards.push({
      id: "imunisasi-catchup",
      title: "Imunisasi Kejar",
      statusText: "Perlu Dicek",
      statusTone: "is-yellow",
      done: false,
      icon: "syringe",
      iconBg: "var(--plum-primary)",
      iconColor: "#ffffff",
      desc: `Belum tercatat: ${catchNames}${extra > 0 ? ` (+${extra} lainnya)` : ""}.`,
      upcoming: true,
    });
  } else if (vaccineGuide.nextUpcomingList.length > 0) {
    const nextNames = vaccineGuide.nextUpcomingList.map((v) => v.name).join(", ");
    cards.push({
      id: "imunisasi-next",
      title: `Imunisasi Usia ${vaccineGuide.nextUpcomingAge} Bulan`,
      statusText: `Usia ${vaccineGuide.nextUpcomingAge} Bln`,
      statusTone: "is-plum",
      done: false,
      icon: "syringe",
      iconBg: "var(--plum-primary)",
      iconColor: "#ffffff",
      desc: `Jadwal berikutnya: ${nextNames}.`,
      upcoming: true,
    });
  } else {
    cards.push({
      id: "imunisasi-complete",
      title: "Imunisasi Utama Lengkap",
      statusText: "Selesai",
      statusTone: "is-green",
      done: true,
      icon: "syringe",
      iconBg: "var(--plum-primary)",
      iconColor: "#ffffff",
      desc: "Seluruh jadwal imunisasi utama telah tercatat.",
      upcoming: false,
    });
  }

  return cards;
}
