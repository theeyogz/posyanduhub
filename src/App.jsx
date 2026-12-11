import { useState } from "react";
import Login from "./pages/Login";
import Beranda from "./pages/Beranda";
import Jadwal from "./pages/Jadwal";
import Kunjungan from "./pages/Kunjungan";
import DataBalita from "./pages/DataBalita";
import Profil from "./pages/Profil";
import KaderBeranda from "./pages/kader/KaderBeranda";
import KaderJadwal from "./pages/kader/KaderJadwal";
import KaderWarga from "./pages/kader/KaderWarga";
import KaderCatat from "./pages/kader/KaderCatat";

const SEED_USERS = [
  {
    id_pengguna: 1,
    name: "Ibu Maria",
    no_kontak: "081234567890",
    password: "123456",
    role: "ibu",
    no_rt: "03",
  },
  {
    id_pengguna: 2,
    name: "Ibu Siti",
    no_kontak: "081987654321",
    password: "123456",
    role: "ibu",
    no_rt: "02",
  },
  {
    id_pengguna: 99,
    name: "Kader Rina",
    no_kontak: "0812",
    password: "123456",
    role: "kader",
    no_rt: "03",
  },
];

const SEED_TODDLERS = [
  {
    id_balita: 1,
    id_ibu: 1,
    nama_balita: "Adek Budi",
    nik: "3578000000000001",
    tanggal_lahir: "2025-08-15",
    jenis_kelamin: "L",
  },
  {
    id_balita: 2,
    id_ibu: 2,
    nama_balita: "Adek Lala",
    nik: "3578000000000002",
    tanggal_lahir: "2025-11-10",
    jenis_kelamin: "P",
  },
  {
    id_balita: 3,
    id_ibu: 1,
    nama_balita: "Adek Nara",
    nik: "3578000000000003",
    tanggal_lahir: "2026-02-10",
    jenis_kelamin: "P",
  },
];

const SEED_SCHEDULES = [
  {
    id_jadwal: 1,
    nama_kegiatan: "Posyandu Rutin Oktober 2026",
    tanggal_kegiatan: "2026-10-15",
    tanggal_label: "Kamis, 15 Oktober 2026",
    waktu_mulai: "08:00",
    waktu_selesai: "11:00",
    nama_lokasi: "Balai Pertemuan RW 03",
    tautan_maps: "https://maps.google.com",
    status_penetapan: "Dikonfirmasi",
    status_hari_h: "Belum dibuka",
    perkiraan_buka_baru: "",
    keterangan_status: "",
    sesi: [
      {
        id_sesi: 1,
        jam_mulai: "08:00",
        jam_selesai: "09:00",
        nama_sesi: "Sesi pagi",
        deskripsi: "Untuk balita yang butuh imunisasi. Ditangani nakes, antrean lebih singkat.",
      },
      {
        id_sesi: 2,
        jam_mulai: "09:00",
        jam_selesai: "11:00",
        nama_sesi: "Sesi santai",
        deskripsi: "Untuk timbang rutin dan PMT. Lebih longgar jika tidak ada imunisasi.",
      },
    ],
  },
  {
    id_jadwal: 2,
    nama_kegiatan: "Posyandu Rutin November 2026",
    tanggal_kegiatan: "2026-11-29",
    tanggal_label: "Minggu, 29 November 2026",
    waktu_mulai: "08:00",
    waktu_selesai: "11:00",
    nama_lokasi: "Balai Pertemuan RW 03",
    tautan_maps: "https://maps.google.com",
    status_penetapan: "Belum Dipastikan",
    status_hari_h: "Belum dibuka",
    perkiraan_buka_baru: "",
    keterangan_status: "",
    sesi: [],
  },
];

const SEED_GROWTH = [
  {
    id_catatan: 1,
    id_balita: 1,
    id_jadwal: 1,
    status_presensi: "Hadir",
    berat_badan_kg: "9.8",
    tinggi_badan_cm: "78.0",
    target_kbm_gram: 300,
    status_gizi: "Naik",
    tindakan_layanan: "Timbang, PMT",
    catatan_kader: "Pertumbuhan baik",
  },
  {
    id_catatan: 2,
    id_balita: 3,
    id_jadwal: 1,
    status_presensi: "Hadir",
    berat_badan_kg: "7.9",
    tinggi_badan_cm: "69.5",
    target_kbm_gram: 300,
    status_gizi: "Naik",
    tindakan_layanan: "Timbang, PMT",
    catatan_kader: "Aktif dan sehat",
  },
];

function formatDateIndo(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getStoredJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialSeededList(storageKey, seedItems, flagKey, idField) {
  const existing = getStoredJSON(storageKey, null);
  if (!existing) return seedItems;
  try {
    if (localStorage.getItem(flagKey)) return existing;
    const existingIds = new Set(existing.map((item) => item[idField]));
    const missing = seedItems.filter((item) => !existingIds.has(item[idField]));
    const merged = missing.length > 0 ? [...existing, ...missing] : existing;
    localStorage.setItem(storageKey, JSON.stringify(merged));
    localStorage.setItem(flagKey, "1");
    return merged;
  } catch {
    return existing;
  }
}

export default function App() {
  const [users, setUsers] = useState(() => getStoredJSON("posyandu_users", SEED_USERS));
  const [toddlers, setToddlers] = useState(() =>
    getInitialSeededList(
      "posyandu_toddlers",
      SEED_TODDLERS,
      "posyandu_seed_maria_2child_toddlers",
      "id_balita"
    )
  );
  const [schedules, setSchedules] = useState(() =>
    getStoredJSON("posyandu_schedules", SEED_SCHEDULES)
  );
  const [growthRecords, setGrowthRecords] = useState(() =>
    getInitialSeededList(
      "posyandu_growth",
      SEED_GROWTH,
      "posyandu_seed_maria_2child_growth",
      "id_catatan"
    )
  );
  const [immunizations, setImmunizations] = useState(() =>
    getStoredJSON("posyandu_immunizations", [])
  );

  const [currentUser, setCurrentUser] = useState(() =>
    getStoredJSON("posyandu_current_user", null)
  );
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [page, setPage] = useState(() => {
    if (!currentUser) return "login";
    return currentUser.role === "kader" ? "kader-beranda" : "beranda";
  });

  const handleLogin = ({ noKontak, password }) => {
    const cleanedPhone = noKontak.replace(/\s+/g, "").trim();
    const foundUser = users.find((u) => u.no_kontak === cleanedPhone);

    if (!foundUser) {
      return {
        ok: false,
        error: "Nomor kontak belum terdaftar. Hubungi kader Posyandu RW 03.",
      };
    }

    if (foundUser.password !== password) {
      return { ok: false, error: "Kata sandi salah." };
    }

    setCurrentUser(foundUser);
    setSelectedChildId(null);
    localStorage.setItem("posyandu_current_user", JSON.stringify(foundUser));
    setPage(foundUser.role === "kader" ? "kader-beranda" : "beranda");
    return { ok: true };
  };

  const handleUpdateUser = ({ name, password }) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      name: name.trim(),
      ...(password ? { password } : {}),
    };

    setCurrentUser(updatedUser);
    localStorage.setItem("posyandu_current_user", JSON.stringify(updatedUser));

    const updatedUsers = users.map((u) =>
      u.id_pengguna === updatedUser.id_pengguna ? updatedUser : u
    );
    setUsers(updatedUsers);
    localStorage.setItem("posyandu_users", JSON.stringify(updatedUsers));
  };

  const handleAddIbu = ({ name, no_kontak, no_rt, password }) => {
    const cleanedPhone = no_kontak.replace(/\s+/g, "").trim();
    if (users.some((u) => u.no_kontak === cleanedPhone)) {
      return { ok: false, error: "Nomor kontak sudah terdaftar." };
    }
    const newUser = {
      id_pengguna: Date.now(),
      name: name.trim(),
      no_kontak: cleanedPhone,
      no_rt: no_rt.trim(),
      password,
      role: "ibu",
    };
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem("posyandu_users", JSON.stringify(updated));
    return { ok: true };
  };

  const handleUpdateIbu = (idPengguna, { name, no_kontak, no_rt, password }) => {
    const cleanedPhone = no_kontak.replace(/\s+/g, "").trim();
    if (users.some((u) => u.id_pengguna !== idPengguna && u.no_kontak === cleanedPhone)) {
      return { ok: false, error: "Nomor kontak sudah digunakan akun lain." };
    }
    const updated = users.map((u) =>
      u.id_pengguna === idPengguna
        ? {
            ...u,
            name: name.trim(),
            no_kontak: cleanedPhone,
            no_rt: no_rt.trim(),
            ...(password && password.trim() ? { password: password.trim() } : {}),
          }
        : u
    );
    setUsers(updated);
    localStorage.setItem("posyandu_users", JSON.stringify(updated));
    return { ok: true };
  };

  const handleAddToddler = (toddlerData) => {
    const cleanedNik = (toddlerData.nik || "").trim();
    if (!/^\d{16}$/.test(cleanedNik)) {
      return { ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." };
    }
    if (toddlers.some((t) => t.nik === cleanedNik)) {
      return { ok: false, error: "NIK balita sudah terdaftar." };
    }

    const newToddler = {
      id_balita: Date.now(),
      ...toddlerData,
      nama_balita: toddlerData.nama_balita.trim(),
      nik: cleanedNik,
    };
    const updated = [...toddlers, newToddler];
    setToddlers(updated);
    localStorage.setItem("posyandu_toddlers", JSON.stringify(updated));
    return { ok: true };
  };

  const handleUpdateToddler = (idBalita, toddlerData) => {
    const cleanedNik = (toddlerData.nik || "").trim();
    if (!/^\d{16}$/.test(cleanedNik)) {
      return { ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." };
    }
    if (toddlers.some((t) => t.id_balita !== idBalita && t.nik === cleanedNik)) {
      return { ok: false, error: "NIK balita sudah terdaftar pada balita lain." };
    }

    const updated = toddlers.map((t) =>
      t.id_balita === idBalita
        ? {
            ...t,
            ...toddlerData,
            nama_balita: toddlerData.nama_balita.trim(),
            nik: cleanedNik,
          }
        : t
    );
    setToddlers(updated);
    localStorage.setItem("posyandu_toddlers", JSON.stringify(updated));
    return { ok: true };
  };

  const handleUpdateSchedule = (idJadwal, patch) => {
    const updated = schedules.map((s) =>
      s.id_jadwal === idJadwal ? { ...s, ...patch } : s
    );
    setSchedules(updated);
    localStorage.setItem("posyandu_schedules", JSON.stringify(updated));
  };

  const handleAddSchedule = (scheduleData) => {
    const newId = Date.now();
    const newItem = {
      id_jadwal: newId,
      ...scheduleData,
      tanggal_label: formatDateIndo(scheduleData.tanggal_kegiatan),
      status_hari_h: "Belum dibuka",
      perkiraan_buka_baru: "",
      keterangan_status: "",
      sesi: [],
    };
    const updated = [...schedules, newItem];
    setSchedules(updated);
    localStorage.setItem("posyandu_schedules", JSON.stringify(updated));
    return newId;
  };

  const handleDeleteSchedule = (idJadwal) => {
    const updated = schedules.filter(
      (s) => !(s.id_jadwal === idJadwal && s.status_penetapan !== "Dikonfirmasi")
    );
    setSchedules(updated);
    localStorage.setItem("posyandu_schedules", JSON.stringify(updated));
  };

  const handleSaveGrowth = (record) => {
    const exists = growthRecords.some(
      (g) => g.id_jadwal === record.id_jadwal && g.id_balita === record.id_balita
    );
    const updated = exists
      ? growthRecords.map((g) =>
          g.id_jadwal === record.id_jadwal && g.id_balita === record.id_balita
            ? { ...g, ...record }
            : g
        )
      : [...growthRecords, { id_catatan: Date.now(), ...record }];

    setGrowthRecords(updated);
    localStorage.setItem("posyandu_growth", JSON.stringify(updated));
  };

  const handleAddImmunization = (immData) => {
    const updated = [...immunizations, { id_riwayat: Date.now(), ...immData }];
    setImmunizations(updated);
    localStorage.setItem("posyandu_immunizations", JSON.stringify(updated));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedChildId(null);
    localStorage.removeItem("posyandu_current_user");
    setPage("login");
  };

  switch (page) {
    case "login":
      return <Login onLogin={handleLogin} />;
    case "jadwal":
      return (
        <Jadwal
          user={currentUser}
          schedules={schedules}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "kunjungan":
      return (
        <Kunjungan
          user={currentUser}
          schedules={schedules}
          toddlers={toddlers}
          selectedChildId={selectedChildId}
          onSelectChild={setSelectedChildId}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "data-balita":
      return (
        <DataBalita
          user={currentUser}
          toddlers={toddlers}
          growthRecords={growthRecords}
          immunizations={immunizations}
          selectedChildId={selectedChildId}
          onSelectChild={setSelectedChildId}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "profil":
      return (
        <Profil
          user={currentUser}
          toddlers={toddlers}
          growthRecords={growthRecords}
          onSelectChild={setSelectedChildId}
          onUpdateUser={handleUpdateUser}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "kader-beranda":
      return (
        <KaderBeranda
          user={currentUser}
          users={users}
          toddlers={toddlers}
          schedules={schedules}
          growthRecords={growthRecords}
          onUpdateSchedule={handleUpdateSchedule}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "kader-jadwal":
      return (
        <KaderJadwal
          user={currentUser}
          schedules={schedules}
          onUpdateSchedule={handleUpdateSchedule}
          onAddSchedule={handleAddSchedule}
          onDeleteSchedule={handleDeleteSchedule}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "kader-warga":
      return (
        <KaderWarga
          user={currentUser}
          users={users}
          toddlers={toddlers}
          onAddIbu={handleAddIbu}
          onUpdateIbu={handleUpdateIbu}
          onAddToddler={handleAddToddler}
          onUpdateToddler={handleUpdateToddler}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "kader-catat":
      return (
        <KaderCatat
          user={currentUser}
          schedules={schedules}
          toddlers={toddlers}
          growthRecords={growthRecords}
          immunizations={immunizations}
          onSaveGrowth={handleSaveGrowth}
          onAddImmunization={handleAddImmunization}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    default:
      return (
        <Beranda
          user={currentUser}
          schedules={schedules}
          toddlers={toddlers}
          growthRecords={growthRecords}
          selectedChildId={selectedChildId}
          onSelectChild={setSelectedChildId}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
  }
}