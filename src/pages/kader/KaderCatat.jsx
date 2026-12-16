import { useState } from "react";
import HeroHeader from "../../components/HeroHeader";
import AppFooter from "../../components/AppFooter";
import Icon from "../../components/Icon";
import { MASTER_IMUNISASI_KIA_2025 } from "../../utils/kiaRules";
import { APP_TODAY_ISO } from "../../utils/toddlerHelpers";
import "../Dashboard.css";

const MASTER_IMUNISASI = MASTER_IMUNISASI_KIA_2025;

const QUICK_SERVICES = ["Vitamin A", "Obat Cacing", "Edukasi MPASI"];

function getDefaultTindakan(toddler, scheduleDateIso) {
  if (!toddler?.tanggal_lahir) return "Timbang rutin";
  const age = calculateAgeMonths(toddler.tanggal_lahir, scheduleDateIso || APP_TODAY_ISO);
  return age < 6 ? "Timbang rutin, Konseling ASI Eksklusif" : "Timbang rutin, PMT Penyuluhan";
}

function calculateAgeMonths(birthDateStr, refDateStr) {
  if (!birthDateStr || !refDateStr) return 0;
  const birth = new Date(`${birthDateStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  let months =
    (ref.getFullYear() - birth.getFullYear()) * 12 + (ref.getMonth() - birth.getMonth());
  if (ref.getDate() < birth.getDate()) {
    months -= 1;
  }
  return Math.max(0, months);
}

function getMonthDiff(earlierIso, laterIso) {
  const d1 = new Date(`${earlierIso}T00:00:00`);
  const d2 = new Date(`${laterIso}T00:00:00`);
  return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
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

function evaluateGrowth({ toddler, activeSchedule, schedules, growthRecords, inputWeight }) {
  if (!toddler || !activeSchedule) {
    return {
      ageMonths: 0,
      targetKbm: null,
      prevWeight: null,
      deltaGram: null,
      status: "-",
      note: "",
    };
  }

  const ageMonths = calculateAgeMonths(toddler.tanggal_lahir, activeSchedule.tanggal_kegiatan);
  const targetKbm = getTargetKbm(ageMonths);

  const scheduleMap = new Map(schedules.map((s) => [s.id_jadwal, s]));
  const priorRecords = growthRecords
    .filter((g) => g.id_balita === toddler.id_balita && g.id_jadwal !== activeSchedule.id_jadwal)
    .map((g) => ({
      ...g,
      tanggal_kegiatan: scheduleMap.get(g.id_jadwal)?.tanggal_kegiatan || "",
    }))
    .filter((g) => g.tanggal_kegiatan && g.tanggal_kegiatan < activeSchedule.tanggal_kegiatan)
    .sort((a, b) => b.tanggal_kegiatan.localeCompare(a.tanggal_kegiatan));

  const latestPrior = priorRecords[0] || null;
  const parsedWeight = parseFloat(inputWeight);
  const hasInputWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;

  if (!hasInputWeight) {
    return {
      ageMonths,
      targetKbm,
      prevWeight:
        latestPrior && latestPrior.status_presensi !== "Absen" && latestPrior.berat_badan_kg
          ? parseFloat(latestPrior.berat_badan_kg)
          : null,
      deltaGram: null,
      status: "Menunggu input BB",
      note: "Masukkan berat badan untuk menghitung status otomatis.",
    };
  }

  if (priorRecords.length === 0 || targetKbm === null) {
    return {
      ageMonths,
      targetKbm,
      prevWeight: null,
      deltaGram: null,
      status: "Baru",
      note: "Penimbangan pertama (belum ada riwayat bulan sebelumnya).",
    };
  }

  const monthDiff = getMonthDiff(latestPrior.tanggal_kegiatan, activeSchedule.tanggal_kegiatan);
  const prevWeightNum = parseFloat(latestPrior.berat_badan_kg);

  if (monthDiff !== 1 || latestPrior.status_presensi === "Absen" || Number.isNaN(prevWeightNum)) {
    return {
      ageMonths,
      targetKbm,
      prevWeight: null,
      deltaGram: null,
      status: "Tidak dinilai",
      note: "Bulan sebelumnya tidak ada data timbang berurutan.",
    };
  }

  const deltaGram = Math.round((parsedWeight - prevWeightNum) * 1000);
  const isNaik = deltaGram >= targetKbm;

  return {
    ageMonths,
    targetKbm,
    prevWeight: prevWeightNum,
    deltaGram,
    status: isNaik ? "Naik" : "Tidak naik",
    note: isNaik
      ? `Status N: Kenaikan Berat Badan Memenuhi KBM (+${deltaGram} gr dari target minimal ${targetKbm} gr).`
      : `Status T: Kenaikan belum mencapai target KBM minimal ${targetKbm} gr.`,
  };
}

export default function KaderCatat({
  user,
  users = [],
  schedules,
  toddlers,
  growthRecords,
  immunizations,
  notifications = [],
  onSaveGrowth,
  onAddImmunization,
  onDeleteImmunization,
  onNavigate,
  onLogout,
}) {
  const [selectedScheduleId, setSelectedScheduleId] = useState(schedules[0]?.id_jadwal || "");
  const [selectedToddlerId, setSelectedToddlerId] = useState(toddlers[0]?.id_balita || "");

  const effectiveScheduleId =
    selectedScheduleId && schedules.some((s) => s.id_jadwal === Number(selectedScheduleId))
      ? Number(selectedScheduleId)
      : schedules[0]?.id_jadwal || "";
  const effectiveToddlerId =
    selectedToddlerId && toddlers.some((t) => t.id_balita === Number(selectedToddlerId))
      ? Number(selectedToddlerId)
      : toddlers[0]?.id_balita || "";
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("semua");
  const [savedNotice, setSavedNotice] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const [openPanels, setOpenPanels] = useState({
    input: true,
    tumbuh: true,
    imunisasi: false,
  });

  const currentRecord = growthRecords.find(
    (g) =>
      g.id_jadwal === Number(effectiveScheduleId) && g.id_balita === Number(effectiveToddlerId)
  );

  const [growthForm, setGrowthForm] = useState({
    status_presensi: currentRecord?.status_presensi || "Hadir",
    berat_badan_kg: currentRecord?.berat_badan_kg || "",
    tinggi_badan_cm: currentRecord?.tinggi_badan_cm || "",
    tindakan_layanan:
      currentRecord?.tindakan_layanan ||
      getDefaultTindakan(toddlers[0], schedules[0]?.tanggal_kegiatan || APP_TODAY_ISO),
    catatan_kader: currentRecord?.catatan_kader || "",
  });

  const [immForm, setImmForm] = useState({
    nama_imunisasi: "",
    tanggal_diberikan: schedules[0]?.tanggal_kegiatan || APP_TODAY_ISO,
    catatan_kipi: "",
  });

  const activeSchedule = schedules.find((s) => s.id_jadwal === Number(effectiveScheduleId));
  const activeToddler = toddlers.find((t) => t.id_balita === Number(effectiveToddlerId));
  const activeMother = users.find((u) => u.id_pengguna === activeToddler?.id_ibu);

  const autoEval = evaluateGrowth({
    toddler: activeToddler,
    activeSchedule,
    schedules,
    growthRecords,
    inputWeight: growthForm.berat_badan_kg,
  });

  const syncGrowthForm = (scheduleId, toddlerId) => {
    const existing = growthRecords.find(
      (g) => g.id_jadwal === Number(scheduleId) && g.id_balita === Number(toddlerId)
    );
    const sch = schedules.find((s) => s.id_jadwal === Number(scheduleId));
    const child = toddlers.find((t) => t.id_balita === Number(toddlerId));
    setGrowthForm({
      status_presensi: existing?.status_presensi || "Hadir",
      berat_badan_kg: existing?.berat_badan_kg || "",
      tinggi_badan_cm: existing?.tinggi_badan_cm || "",
      tindakan_layanan:
        existing?.tindakan_layanan ||
        getDefaultTindakan(child, sch?.tanggal_kegiatan || APP_TODAY_ISO),
      catatan_kader: existing?.catatan_kader || "",
    });
  };

  const handleSelectSchedule = (scheduleId) => {
    setSelectedScheduleId(scheduleId);
    syncGrowthForm(scheduleId, effectiveToddlerId);
    const nextSch = schedules.find((s) => s.id_jadwal === Number(scheduleId));
    if (nextSch?.tanggal_kegiatan) {
      setImmForm((prev) => ({ ...prev, tanggal_diberikan: nextSch.tanggal_kegiatan }));
    }
  };

  const handleSelectToddler = (toddlerId) => {
    setSelectedToddlerId(toddlerId);
    syncGrowthForm(effectiveScheduleId, toddlerId);
    if (activeSchedule?.tanggal_kegiatan) {
      setImmForm((prev) => ({ ...prev, tanggal_diberikan: activeSchedule.tanggal_kegiatan }));
    }
    setIsEditing(true);
    setOpenPanels((prev) => ({ ...prev, input: true, tumbuh: true }));
  };

  const togglePanel = (key) => {
    setOpenPanels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const appendQuickService = (tag) => {
    setGrowthForm((prev) => {
      if (prev.tindakan_layanan.toLowerCase().includes(tag.toLowerCase())) return prev;
      const next = prev.tindakan_layanan.trim()
        ? `${prev.tindakan_layanan.trim()}, ${tag}`
        : tag;
      return { ...prev, tindakan_layanan: next };
    });
  };

  const getRecordForChild = (childId) =>
    growthRecords.find(
      (g) => g.id_jadwal === Number(effectiveScheduleId) && g.id_balita === childId
    );

  const countAll = toddlers.length;
  const countUnrecorded = toddlers.filter((t) => !getRecordForChild(t.id_balita)).length;
  const countRecorded = toddlers.filter((t) => Boolean(getRecordForChild(t.id_balita))).length;

  const filteredToddlers = toddlers.filter((child) => {
    const rec = getRecordForChild(child.id_balita);
    if (filterTab === "belum" && rec) return false;
    if (filterTab === "sudah" && !rec) return false;

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      child.nama_balita.toLowerCase().includes(query) ||
      (child.nik || "").toLowerCase().includes(query)
    );
  });

  const handleSubmitAll = async (e) => {
    e.preventDefault();
    if (!effectiveScheduleId || !effectiveToddlerId) return;

    const isAbsen = growthForm.status_presensi === "Absen";
    await onSaveGrowth({
      id_jadwal: Number(effectiveScheduleId),
      id_balita: Number(effectiveToddlerId),
      status_presensi: growthForm.status_presensi,
      berat_badan_kg: isAbsen ? "" : growthForm.berat_badan_kg,
      tinggi_badan_cm: isAbsen ? "" : growthForm.tinggi_badan_cm,
      target_kbm_gram: isAbsen ? null : autoEval.targetKbm,
      status_gizi: isAbsen ? "-" : autoEval.status,
      tindakan_layanan: isAbsen ? "-" : growthForm.tindakan_layanan,
      catatan_kader: growthForm.catatan_kader,
    });

    if (immForm.nama_imunisasi) {
      await onAddImmunization({
        id_balita: Number(effectiveToddlerId),
        id_jadwal: Number(effectiveScheduleId) || null,
        ...immForm,
      });
      setImmForm((prev) => ({ ...prev, nama_imunisasi: "", catatan_kipi: "" }));
    }

    setSavedNotice("Catatan layanan tersimpan.");
    setIsEditing(false);
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const childImmunizations = immunizations.filter(
    (im) => im.id_balita === Number(effectiveToddlerId)
  );

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="kader-catat"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <h1 className="hero-title">Catat Layanan Posyandu</h1>
          <p className="hero-subtitle">
            Input presensi kehadiran, pengukuran antropometri balita (BB/TB), dan catatan imunisasi
            berbasis standar KMS digital.
          </p>
        </div>
      </HeroHeader>

      <main className="main-container">
        <article
          className="card"
          style={{
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ fontSize: "15.5px", fontWeight: 800 }}>Pilih Sesi Jadwal Posyandu</h2>
            <p className="card-subtext">
              Catatan yang disimpan terhubung ke sesi jadwal posyandu yang dipilih.
            </p>
          </div>
          <select
            className="select-input"
            style={{ maxWidth: "420px" }}
            value={effectiveScheduleId}
            onChange={(e) => handleSelectSchedule(Number(e.target.value))}
          >
            {schedules.length === 0 ? (
              <option value="">-- Belum ada jadwal posyandu --</option>
            ) : (
              schedules.map((sch) => (
                <option key={sch.id_jadwal} value={sch.id_jadwal}>
                  {sch.nama_kegiatan} ({sch.tanggal_label} &bull; {sch.nama_lokasi})
                </option>
              ))
            )}
          </select>
        </article>

        {!isEditing ? (
          <article className="card">
            <div className="card-header">
              <div>
                <h2>Daftar Kehadiran &amp; Antrean Penimbangan</h2>
                <p className="card-subtext">
                  Pilih nama balita atau cari berdasarkan NIK untuk memulai entry data.
                </p>
              </div>
              <span className="soft-pill is-plum">{countAll} Terdaftar</span>
            </div>

            {savedNotice && (
              <p
                className="save-toast"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  marginBottom: "14px",
                }}
              >
                <Icon name="check" size={14} />
                {savedNotice}
              </p>
            )}

            <div className="form-field">
              <label htmlFor="cat-search">Pencarian</label>
              <input
                id="cat-search"
                type="text"
                className="text-input"
                placeholder="Cari nama balita atau NIK..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-pills-row">
              <button
                type="button"
                className={`filter-pill-btn ${filterTab === "semua" ? "is-active" : ""}`}
                onClick={() => setFilterTab("semua")}
              >
                Semua ({countAll})
              </button>
              <button
                type="button"
                className={`filter-pill-btn ${filterTab === "belum" ? "is-active" : ""}`}
                onClick={() => setFilterTab("belum")}
              >
                Belum Dicatat ({countUnrecorded})
              </button>
              <button
                type="button"
                className={`filter-pill-btn ${filterTab === "sudah" ? "is-active" : ""}`}
                onClick={() => setFilterTab("sudah")}
              >
                Sudah Dicatat ({countRecorded})
              </button>
            </div>

            <p className="card-subtext" style={{ marginBottom: "10px", fontSize: "12px" }}>
              Menampilkan {filteredToddlers.length} dari {countAll} balita
            </p>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>NAMA BALITA &amp; NIK</th>
                    <th>PRESENSI</th>
                    <th style={{ whiteSpace: "nowrap" }}>BB / TB</th>
                    <th style={{ width: "1%", whiteSpace: "nowrap", padding: "11px 8px" }}>STATUS KMS</th>
                    <th>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredToddlers.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: "14px 0" }}>
                        <div className="empty-table-state">
                          <strong>Tidak ada data balita yang sesuai</strong>
                          <p>Pilih status lain atau ubah pencarian untuk melihat antrean balita.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredToddlers.map((child) => {
                      const rec = getRecordForChild(child.id_balita);
                      const isSelected = isEditing && child.id_balita === Number(selectedToddlerId);
                      const age = calculateAgeMonths(
                        child.tanggal_lahir,
                        activeSchedule?.tanggal_kegiatan || APP_TODAY_ISO
                      );
                      return (
                        <tr key={child.id_balita} className={isSelected ? "is-selected-row" : ""}>
                          <td>
                            <div className="fw-bold">{child.nama_balita}</div>
                            <div style={{ fontSize: "11px", color: "#64748b" }}>
                              NIK {child.nik || "-"} &bull; {child.jenis_kelamin} &bull; {age} bln
                            </div>
                          </td>
                          <td>
                            <span
                              style={{
                                fontWeight: 700,
                                fontSize: "12px",
                                color: rec?.status_presensi === "Hadir" ? "var(--plum-primary)" : "#64748b",
                              }}
                            >
                              {rec?.status_presensi || "Belum dicatat"}
                            </span>
                          </td>
                          <td style={{ whiteSpace: "nowrap" }}>
                            {rec?.berat_badan_kg ? (
                              <div>
                                <strong>{rec.berat_badan_kg} kg</strong>
                                <div style={{ fontSize: "11px", color: "#64748b" }}>
                                  {rec.tinggi_badan_cm || "-"} cm
                                </div>
                              </div>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td style={{ width: "1%", whiteSpace: "nowrap", padding: "13px 8px" }}>
                            {rec?.status_gizi && rec.status_gizi !== "-" ? (
                              <span style={{ fontWeight: 700, fontSize: "12px", color: "var(--plum-primary)" }}>
                                {rec.status_gizi}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={rec ? "btn-outline btn-sm" : "btn-primary btn-sm"}
                              onClick={() => handleSelectToddler(child.id_balita)}
                            >
                              {rec ? "Ubah" : "Catat"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </article>
        ) : (
          <article className="card">
            <nav className="kader-breadcrumb" aria-label="Breadcrumb Catatan Layanan">
              <button
                type="button"
                className="kader-breadcrumb-link"
                onClick={() => setIsEditing(false)}
              >
                Daftar Kehadiran
              </button>
              <span className="kader-breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <span className="kader-breadcrumb-current">Catatan Layanan</span>
            </nav>

            <form className="stack-col" style={{ gap: "14px" }} onSubmit={handleSubmitAll}>
              <div className="selected-child-banner">
                <h3>{activeToddler?.nama_balita || "Pilih Balita"}</h3>
                <p>
                  NIK {activeToddler?.nik || "-"} &bull; Usia {autoEval.ageMonths} bulan
                </p>
                <span>Ibu / Wali: {activeMother?.name || "-"}</span>
              </div>

            <div className="accordion-card">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => togglePanel("input")}
              >
                <div>
                  <strong>Input Data</strong>
                  <span>Presensi, tindakan, dan catatan kader</span>
                </div>
                <span style={{ color: "#64748b", display: "inline-flex" }}>
                  <Icon name={openPanels.input ? "chevron-up" : "chevron-down"} size={17} />
                </span>
              </button>

              {openPanels.input && (
                <div className="accordion-body">
                  <div className="form-field">
                    <label htmlFor="cat-presensi">Status Presensi</label>
                    <select
                      id="cat-presensi"
                      className="select-input"
                      value={growthForm.status_presensi}
                      onChange={(e) =>
                        setGrowthForm({ ...growthForm, status_presensi: e.target.value })
                      }
                    >
                      <option value="Hadir">Hadir di Posyandu</option>
                      <option value="Susulan">Hadir Susulan</option>
                      <option value="Absen">Absen</option>
                    </select>
                  </div>

                  {growthForm.status_presensi !== "Absen" && (
                    <>
                      <div className="form-field">
                        <label htmlFor="cat-layanan">Tindakan &amp; Layanan Posyandu</label>
                        <input
                          id="cat-layanan"
                          type="text"
                          className="text-input"
                          value={growthForm.tindakan_layanan}
                          onChange={(e) =>
                            setGrowthForm({ ...growthForm, tindakan_layanan: e.target.value })
                          }
                        />
                        <div className="quick-tag-row">
                          {QUICK_SERVICES.map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              className="quick-tag-chip"
                              onClick={() => appendQuickService(tag)}
                            >
                              + {tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-field">
                        <label htmlFor="cat-note">Catatan Kader / Konseling (Opsional)</label>
                        <textarea
                          id="cat-note"
                          className="textarea-input"
                          placeholder="Pertumbuhan sangat baik, ibu aktif memberikan variasi protein hewani (telur & ikan)."
                          value={growthForm.catatan_kader}
                          onChange={(e) =>
                            setGrowthForm({ ...growthForm, catatan_kader: e.target.value })
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="accordion-card">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => togglePanel("tumbuh")}
              >
                <div>
                  <strong>Tumbuh Kembang</strong>
                  <span>Pengukuran antropometri dan hasil KMS</span>
                </div>
                <span style={{ color: "#64748b", display: "inline-flex" }}>
                  <Icon name={openPanels.tumbuh ? "chevron-up" : "chevron-down"} size={17} />
                </span>
              </button>

              {openPanels.tumbuh && growthForm.status_presensi !== "Absen" && (
                <div className="accordion-body">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="cat-bb">Berat badan (kg)</label>
                      <input
                        id="cat-bb"
                        type="number"
                        step="0.1"
                        min="0"
                        className="text-input"
                        placeholder="9.8"
                        value={growthForm.berat_badan_kg}
                        onChange={(e) =>
                          setGrowthForm({ ...growthForm, berat_badan_kg: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cat-tb">Tinggi badan (cm)</label>
                      <input
                        id="cat-tb"
                        type="number"
                        step="0.1"
                        min="0"
                        className="text-input"
                        placeholder="78.0"
                        value={growthForm.tinggi_badan_cm}
                        onChange={(e) =>
                          setGrowthForm({ ...growthForm, tinggi_badan_cm: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="auto-calc-box">
                    <div className="auto-calc-header">
                      <span className="session-label" style={{ marginBottom: 0 }}>
                        HASIL PERHITUNGAN OTOMATIS KMS
                      </span>
                      <span className="soft-pill is-yellow">
                        {autoEval.status}
                      </span>
                    </div>

                    <div className="auto-calc-grid">
                      <div className="auto-calc-item">
                        <span>Target KBM ({autoEval.ageMonths} bln)</span>
                        <strong>
                          {autoEval.targetKbm !== null ? `${autoEval.targetKbm} gram` : "-"}
                        </strong>
                      </div>
                      <div className="auto-calc-item">
                        <span>BB Kunjungan Lalu</span>
                        <strong>
                          {autoEval.prevWeight !== null ? `${autoEval.prevWeight} kg` : "Belum ada"}
                        </strong>
                      </div>
                      <div className="auto-calc-item">
                        <span>Selisih Kenaikan</span>
                        <strong
                          className={
                            autoEval.deltaGram !== null &&
                            autoEval.targetKbm !== null &&
                            autoEval.deltaGram >= autoEval.targetKbm
                              ? "is-green"
                              : ""
                          }
                        >
                          {autoEval.deltaGram !== null
                            ? `${autoEval.deltaGram > 0 ? "+" : ""}${autoEval.deltaGram} gr`
                            : "-"}
                        </strong>
                      </div>
                    </div>

                    <p className="auto-calc-note">
                      {autoEval.note || "Masukkan berat badan untuk menghitung status otomatis."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="accordion-card">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => togglePanel("imunisasi")}
              >
                <div>
                  <strong>Imunisasi</strong>
                  <span>{childImmunizations.length} catatan imunisasi pada sesi ini</span>
                </div>
                <span style={{ color: "#64748b", display: "inline-flex" }}>
                  <Icon name={openPanels.imunisasi ? "chevron-up" : "chevron-down"} size={17} />
                </span>
              </button>

              {openPanels.imunisasi && (
                <div className="accordion-body">
                  {childImmunizations.length === 0 ? (
                    <div className="empty-table-state">
                      <strong>Belum ada catatan imunisasi</strong>
                      <p>Tambahkan catatan imunisasi yang diberikan pada sesi ini.</p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {childImmunizations.map((item) => (
                        <div
                          key={item.id_riwayat}
                          style={{
                            padding: "10px 12px",
                            borderRadius: "10px",
                            backgroundColor: "#f8fafc",
                            fontSize: "12.5px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                          }}
                        >
                          <div>
                            <strong style={{ display: "block" }}>{item.nama_imunisasi}</strong>
                            <span style={{ color: "#64748b" }}>
                              {item.tanggal_diberikan}
                              {item.catatan_kipi ? ` • ${item.catatan_kipi}` : ""}
                            </span>
                          </div>
                          {onDeleteImmunization && (
                            <button
                              type="button"
                              className="text-danger-btn"
                              onClick={() => onDeleteImmunization(item.id_riwayat)}
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="form-field">
                    <label htmlFor="imm-jenis">Jenis Imunisasi</label>
                    <select
                      id="imm-jenis"
                      className="select-input"
                      value={immForm.nama_imunisasi}
                      onChange={(e) => setImmForm({ ...immForm, nama_imunisasi: e.target.value })}
                    >
                      <option value="">Pilih jenis imunisasi</option>
                      {MASTER_IMUNISASI.map((vaksin) => (
                        <option key={vaksin} value={vaksin}>
                          {vaksin}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="imm-tgl">Tanggal Pemberian</label>
                    <input
                      id="imm-tgl"
                      type="date"
                      className="text-input"
                      value={immForm.tanggal_diberikan}
                      onChange={(e) =>
                        setImmForm({ ...immForm, tanggal_diberikan: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="imm-kipi">Catatan Imunisasi (Opsional)</label>
                    <input
                      id="imm-kipi"
                      type="text"
                      className="text-input"
                      placeholder="Tambahkan catatan pemberian imunisasi..."
                      value={immForm.catatan_kipi}
                      onChange={(e) => setImmForm({ ...immForm, catatan_kipi: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setIsEditing(false)}
                >
                  Kembali
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Simpan Catatan Layanan
                </button>
              </div>
            </form>
          </article>
        )}
      </main>

      <AppFooter variant="kader" />
    </div>
  );
}
