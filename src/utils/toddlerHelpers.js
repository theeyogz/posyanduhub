export function calculateAgeMonths(birthDateStr, refDateStr = "2026-10-15") {
  if (!birthDateStr) return 14;
  const birth = new Date(`${birthDateStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime())) return 14;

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

export function getChildOptionsForUser(toddlers = [], user) {
  const userToddlers = toddlers.filter((t) => t.id_ibu === user?.id_pengguna);
  if (userToddlers.length > 0) return userToddlers;
  return [
    {
      id_balita: 1,
      nama_balita: "Adek Budi",
      nik: "3578000000000001",
      tanggal_lahir: "2025-08-15",
      jenis_kelamin: "L",
    },
  ];
}

export function resolveActiveChild(childOptions, selectedChildId) {
  return (
    childOptions.find((c) => c.id_balita === Number(selectedChildId)) || childOptions[0]
  );
}

export function getLatestGrowthForChild(growthRecords = [], childId) {
  const matches = growthRecords.filter(
    (g) => g.id_balita === childId && g.status_presensi !== "Absen" && g.berat_badan_kg
  );
  return matches.length > 0 ? matches[matches.length - 1] : null;
}
