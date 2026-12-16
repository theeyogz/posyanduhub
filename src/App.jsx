import { useEffect, useState } from "react";
import { api } from "./api/client";
import { buildNotifications } from "./utils/toddlerHelpers";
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

const DB_OFFLINE_ERROR =
  "Tidak dapat terhubung ke server database. Pastikan koneksi internet aktif dan coba lagi.";

function getStoredJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [users, setUsers] = useState(() => getStoredJSON("posyandu_users", []));
  const [toddlers, setToddlers] = useState(() => getStoredJSON("posyandu_toddlers", []));
  const [schedules, setSchedules] = useState(() => getStoredJSON("posyandu_schedules", []));
  const [growthRecords, setGrowthRecords] = useState(() => getStoredJSON("posyandu_growth", []));
  const [immunizations, setImmunizations] = useState(() =>
    getStoredJSON("posyandu_immunizations", [])
  );
  const [checklistByChild, setChecklistByChild] = useState(() =>
    getStoredJSON("posyandu_checklist_by_child", {})
  );

  const [currentUser, setCurrentUser] = useState(() =>
    getStoredJSON("posyandu_current_user", null)
  );
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [page, setPage] = useState(() => {
    if (!currentUser) return "login";
    return currentUser.role === "kader" ? "kader-beranda" : "beranda";
  });

  const applyBootstrapSnapshot = (res) => {
    if (!res?.ok) return;
    if (Array.isArray(res.users)) {
      setUsers(res.users);
      localStorage.setItem("posyandu_users", JSON.stringify(res.users));
      setCurrentUser((prev) => {
        if (!prev) return null;
        const refreshed =
          res.users.find((u) => u.id_pengguna === prev.id_pengguna) ||
          res.users.find((u) => u.no_kontak === prev.no_kontak);
        if (refreshed) {
          localStorage.setItem("posyandu_current_user", JSON.stringify(refreshed));
          return refreshed;
        }
        return prev;
      });
    }
    if (Array.isArray(res.toddlers)) {
      setToddlers(res.toddlers);
      localStorage.setItem("posyandu_toddlers", JSON.stringify(res.toddlers));
    }
    if (Array.isArray(res.schedules)) {
      setSchedules(res.schedules);
      localStorage.setItem("posyandu_schedules", JSON.stringify(res.schedules));
    }
    if (Array.isArray(res.growthRecords)) {
      setGrowthRecords(res.growthRecords);
      localStorage.setItem("posyandu_growth", JSON.stringify(res.growthRecords));
    }
    if (Array.isArray(res.immunizations)) {
      setImmunizations(res.immunizations);
      localStorage.setItem("posyandu_immunizations", JSON.stringify(res.immunizations));
    }
    if (res.checklistByChild && typeof res.checklistByChild === "object") {
      setChecklistByChild(res.checklistByChild);
      localStorage.setItem("posyandu_checklist_by_child", JSON.stringify(res.checklistByChild));
    }
  };

  useEffect(() => {
    let active = true;
    api.bootstrap().then((res) => {
      if (!active || !res.ok) return;
      applyBootstrapSnapshot(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshFromBackend = async () => {
    const snap = await api.bootstrap();
    applyBootstrapSnapshot(snap);
  };

  const handleLogin = async ({ noKontak, password, portalMode }) => {
    const cleanedPhone = noKontak.replace(/\s+/g, "").trim();
    const apiRes = await api.login({ noKontak: cleanedPhone, password, portalMode });

    if (!apiRes.ok) {
      return {
        ok: false,
        error: apiRes.offline ? DB_OFFLINE_ERROR : apiRes.error || "Gagal masuk.",
      };
    }

    setCurrentUser(apiRes.user);
    setSelectedChildId(null);
    localStorage.setItem("posyandu_current_user", JSON.stringify(apiRes.user));
    await refreshFromBackend();
    setPage(apiRes.user.role === "kader" ? "kader-beranda" : "beranda");
    return { ok: true };
  };

  const handleUpdateUser = async ({ name, password }) => {
    if (!currentUser) return;

    const apiRes = await api.updateUser(currentUser.id_pengguna, { name, password });
    if (apiRes.ok && apiRes.user) {
      setCurrentUser(apiRes.user);
      localStorage.setItem("posyandu_current_user", JSON.stringify(apiRes.user));
      setUsers((prev) => {
        const next = prev.map((u) => (u.id_pengguna === apiRes.user.id_pengguna ? apiRes.user : u));
        localStorage.setItem("posyandu_users", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleAddIbu = async ({ name, no_kontak, no_rt, password }) => {
    const cleanedPhone = no_kontak.replace(/\s+/g, "").trim();
    const apiRes = await api.addIbu({ name, no_kontak: cleanedPhone, no_rt, password });

    if (!apiRes.ok) {
      return { ok: false, error: apiRes.offline ? DB_OFFLINE_ERROR : apiRes.error };
    }
    setUsers((prev) => {
      const next = [...prev, apiRes.user];
      localStorage.setItem("posyandu_users", JSON.stringify(next));
      return next;
    });
    return { ok: true };
  };

  const handleUpdateIbu = async (idPengguna, { name, no_kontak, no_rt, password }) => {
    const cleanedPhone = no_kontak.replace(/\s+/g, "").trim();
    const apiRes = await api.updateIbu(idPengguna, {
      name,
      no_kontak: cleanedPhone,
      no_rt,
      password,
    });

    if (!apiRes.ok) {
      return { ok: false, error: apiRes.offline ? DB_OFFLINE_ERROR : apiRes.error };
    }
    setUsers((prev) => {
      const next = prev.map((u) => (u.id_pengguna === idPengguna ? apiRes.user : u));
      localStorage.setItem("posyandu_users", JSON.stringify(next));
      return next;
    });
    return { ok: true };
  };

  const handleAddToddler = async (toddlerData) => {
    const cleanedNik = (toddlerData.nik || "").trim();
    if (!/^\d{16}$/.test(cleanedNik)) {
      return { ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." };
    }

    const apiRes = await api.addToddler({ ...toddlerData, nik: cleanedNik });
    if (!apiRes.ok) {
      return { ok: false, error: apiRes.offline ? DB_OFFLINE_ERROR : apiRes.error };
    }
    setToddlers((prev) => {
      const next = [...prev, apiRes.toddler];
      localStorage.setItem("posyandu_toddlers", JSON.stringify(next));
      return next;
    });
    return { ok: true };
  };

  const handleUpdateToddler = async (idBalita, toddlerData) => {
    const cleanedNik = (toddlerData.nik || "").trim();
    if (!/^\d{16}$/.test(cleanedNik)) {
      return { ok: false, error: "NIK balita wajib terdiri dari 16 digit angka." };
    }

    const apiRes = await api.updateToddler(idBalita, { ...toddlerData, nik: cleanedNik });
    if (!apiRes.ok) {
      return { ok: false, error: apiRes.offline ? DB_OFFLINE_ERROR : apiRes.error };
    }
    setToddlers((prev) => {
      const next = prev.map((t) => (t.id_balita === idBalita ? apiRes.toddler : t));
      localStorage.setItem("posyandu_toddlers", JSON.stringify(next));
      return next;
    });
    return { ok: true };
  };

  const handleUpdateSchedule = async (idJadwal, patch) => {
    const apiRes = await api.updateSchedule(idJadwal, patch);
    if (apiRes.ok && apiRes.schedule) {
      setSchedules((prev) => {
        const next = prev.map((s) => (s.id_jadwal === idJadwal ? apiRes.schedule : s));
        localStorage.setItem("posyandu_schedules", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleAddSchedule = async (scheduleData) => {
    const apiRes = await api.addSchedule(scheduleData);
    if (apiRes.ok && apiRes.schedule) {
      setSchedules((prev) => {
        const next = [...prev, apiRes.schedule];
        localStorage.setItem("posyandu_schedules", JSON.stringify(next));
        return next;
      });
      return apiRes.schedule.id_jadwal;
    }
    return null;
  };

  const handleDeleteSchedule = async (idJadwal) => {
    const apiRes = await api.deleteSchedule(idJadwal);
    if (apiRes.ok) {
      setSchedules((prev) => {
        const next = prev.filter((s) => s.id_jadwal !== idJadwal);
        localStorage.setItem("posyandu_schedules", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleSaveGrowth = async (record) => {
    const apiRes = await api.saveGrowth(record);
    if (apiRes.ok && apiRes.record) {
      setGrowthRecords((prev) => {
        const exists = prev.some(
          (g) =>
            g.id_jadwal === apiRes.record.id_jadwal &&
            g.id_balita === apiRes.record.id_balita
        );
        const next = exists
          ? prev.map((g) =>
              g.id_jadwal === apiRes.record.id_jadwal &&
              g.id_balita === apiRes.record.id_balita
                ? apiRes.record
                : g
            )
          : [...prev, apiRes.record];
        localStorage.setItem("posyandu_growth", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleAddImmunization = async (immData) => {
    const apiRes = await api.addImmunization(immData);
    if (apiRes.ok && apiRes.immunization) {
      setImmunizations((prev) => {
        const next = [...prev, apiRes.immunization];
        localStorage.setItem("posyandu_immunizations", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleDeleteImmunization = async (idRiwayat) => {
    const apiRes = await api.deleteImmunization(idRiwayat);
    if (apiRes.ok) {
      setImmunizations((prev) => {
        const next = prev.filter((im) => im.id_riwayat !== idRiwayat);
        localStorage.setItem("posyandu_immunizations", JSON.stringify(next));
        return next;
      });
    }
  };

  const handleToggleChecklist = async (childId, itemId, currentChecked) => {
    const numericId = Number(childId);
    const key = String(childId || "default");
    const nextValue = !currentChecked;

    setChecklistByChild((prev) => {
      const childMap = prev[key] || {};
      const next = {
        ...prev,
        [key]: {
          ...childMap,
          [itemId]: nextValue,
        },
      };
      localStorage.setItem("posyandu_checklist_by_child", JSON.stringify(next));
      return next;
    });

    if (numericId > 0) {
      await api.saveChecklist({
        id_balita: numericId,
        kode_item: itemId,
        sudah_siap: nextValue,
      });
    }
  };

  const notifications = buildNotifications({
    isKader: currentUser?.role === "kader",
    schedules,
    toddlers,
    growthRecords,
  });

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
          toddlers={toddlers}
          growthRecords={growthRecords}
          selectedChildId={selectedChildId}
          notifications={notifications}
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
          growthRecords={growthRecords}
          immunizations={immunizations}
          selectedChildId={selectedChildId}
          checklistByChild={checklistByChild}
          onToggleChecklist={handleToggleChecklist}
          notifications={notifications}
          onSelectChild={setSelectedChildId}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "data-balita":
      return (
        <DataBalita
          user={currentUser}
          schedules={schedules}
          toddlers={toddlers}
          growthRecords={growthRecords}
          immunizations={immunizations}
          selectedChildId={selectedChildId}
          notifications={notifications}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
    case "profil":
      return (
        <Profil
          user={currentUser}
          schedules={schedules}
          toddlers={toddlers}
          growthRecords={growthRecords}
          notifications={notifications}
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
          notifications={notifications}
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
          notifications={notifications}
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
          immunizations={immunizations}
          notifications={notifications}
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
          users={users}
          schedules={schedules}
          toddlers={toddlers}
          growthRecords={growthRecords}
          immunizations={immunizations}
          notifications={notifications}
          onSaveGrowth={handleSaveGrowth}
          onAddImmunization={handleAddImmunization}
          onDeleteImmunization={handleDeleteImmunization}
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
          immunizations={immunizations}
          selectedChildId={selectedChildId}
          checklistByChild={checklistByChild}
          onToggleChecklist={handleToggleChecklist}
          notifications={notifications}
          onSelectChild={setSelectedChildId}
          onNavigate={setPage}
          onLogout={handleLogout}
        />
      );
  }
}