import { useState } from "react";
import Navbar from "../../components/Navbar";
import "../Dashboard.css";

const MASTER_IMUNISASI = [
  "Hepatitis B (HB-0)",
  "BCG",
  "Polio Tetes 1 (OPV 1)",
  "DPT-HB-Hib 1",
  "Polio Tetes 2 (OPV 2)",
  "DPT-HB-Hib 2",
  "Polio Tetes 3 (OPV 3)",
  "DPT-HB-Hib 3",
  "Polio Tetes 4 (OPV 4)",
  "Polio Suntik (IPV 1)",
  "Campak-Rubella (MR 1)",
  "DPT-HB-Hib Lanjutan",
  "Campak-Rubella Lanjutan (MR 2)",
  "Vitamin A Kapsul Biru (100.000 IU)",
  "Vitamin A Kapsul Merah (200.000 IU)",
];

function calculateAgeMonths(birthDateStr, refDateStr) {
  if (!birthDateStr || !refDateStr) return 0;
  const birth = new Date(`${birthDateStr}T00:00:00`);
  const ref = new Date(`${refDateStr}T00:00:00`);
  let months =
    (ref.getFullYear() - birth.getFullYear()) * 12 +
    (ref.getMonth() - birth.getMonth());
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

function getStatusPillClass(status) {
  if (status === "Naik") return "is-naik";
  if (status === "Tidak naik") return "is-tidak-naik";
  if (status === "Baru") return "is-baru";
  return "is-absen";
}

function formatStatusWithDelta(status, deltaGram) {
  if (!status || status === "-") return "-";
  if (deltaGram === null || deltaGram === undefined) return status;
  const sign = deltaGram > 0 ? "+" : "";
  return `${status} (${sign}${deltaGram} g)`;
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

  if (
    monthDiff !== 1 ||
    latestPrior.status_presensi === "Absen" ||
    Number.isNaN(prevWeightNum)
  ) {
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
      ? `Kenaikan memenuhi target KBM minimal ${targetKbm} g.`
      : `Kenaikan belum mencapai target KBM minimal ${targetKbm} g.`,
  };
}

export default function KaderCatat({
  user,
  schedules,
  toddlers,
  growthRecords,
  immunizations,
  onSaveGrowth,
  onAddImmunization,
  onNavigate,
  onLogout,
}) {
  const [selectedScheduleId, setSelectedScheduleId] = useState(
    schedules[0]?.id_jadwal || ""
  );
  const [selectedToddlerId, setSelectedToddlerId] = useState(
    toddlers[0]?.id_balita || ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [formTab, setFormTab] = useState("tumbuh");
  const [savedNotice, setSavedNotice] = useState("");

  const currentRecord = growthRecords.find(
    (g) =>
      g.id_jadwal === Number(selectedScheduleId) &&
      g.id_balita === Number(selectedToddlerId)
  );

  const [growthForm, setGrowthForm] = useState({
    status_presensi: currentRecord?.status_presensi || "Hadir",
    berat_badan_kg: currentRecord?.berat_badan_kg || "",
    tinggi_badan_cm: currentRecord?.tinggi_badan_cm || "",
    tindakan_layanan: currentRecord?.tindakan_layanan || "Timbang, PMT",
    catatan_kader: currentRecord?.catatan_kader || "",
  });

  const [immForm, setImmForm] = useState({
    nama_imunisasi: MASTER_IMUNISASI[14],
    tanggal_diberikan: new Date().toISOString().split("T")[0],
    catatan_kipi: "",
  });

  const activeSchedule = schedules.find((s) => s.id_jadwal === Number(selectedScheduleId));
  const activeToddler = toddlers.find((t) => t.id_balita === Number(selectedToddlerId));

  const autoEval = evaluateGrowth({
    toddler: activeToddler,
    activeSchedule,
    schedules,
    growthRecords,
    inputWeight: growthForm.berat_badan_kg,
  });

  const syncGrowthForm = (scheduleId, toddlerId) => {
    const existing = growthRecords.find(
      (g) =>
        g.id_jadwal === Number(scheduleId) &&
        g.id_balita === Number(toddlerId)
    );
    setGrowthForm({
      status_presensi: existing?.status_presensi || "Hadir",
      berat_badan_kg: existing?.berat_badan_kg || "",
      tinggi_badan_cm: existing?.tinggi_badan_cm || "",
      tindakan_layanan: existing?.tindakan_layanan || "Timbang, PMT",
      catatan_kader: existing?.catatan_kader || "",
    });
  };

  const handleSelectSchedule = (scheduleId) => {
    setSelectedScheduleId(scheduleId);
    syncGrowthForm(scheduleId, selectedToddlerId);
  };

  const handleSelectToddler = (toddlerId) => {
    setSelectedToddlerId(toddlerId);
    syncGrowthForm(selectedScheduleId, toddlerId);
  };

  const filteredToddlers = toddlers.filter((child) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    const matchName = child.nama_balita.toLowerCase().includes(query);
    const matchNik = (child.nik || "").toLowerCase().includes(query);
    return matchName || matchNik;
  });

  const handleSubmitGrowth = (e) => {
    e.preventDefault();
    if (!selectedScheduleId || !selectedToddlerId) return;

    const isAbsen = growthForm.status_presensi === "Absen";

    onSaveGrowth({
      id_jadwal: Number(selectedScheduleId),
      id_balita: Number(selectedToddlerId),
      status_presensi: growthForm.status_presensi,
      berat_badan_kg: isAbsen ? "" : growthForm.berat_badan_kg,
      tinggi_badan_cm: isAbsen ? "" : growthForm.tinggi_badan_cm,
      target_kbm_gram: isAbsen ? null : autoEval.targetKbm,
      status_gizi: isAbsen ? "-" : autoEval.status,
      tindakan_layanan: isAbsen ? "-" : growthForm.tindakan_layanan,
      catatan_kader: growthForm.catatan_kader,
    });

    setSavedNotice("Catatan tumbuh kembang tersimpan.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleSubmitImmunization = (e) => {
    e.preventDefault();
    if (!selectedToddlerId) return;

    onAddImmunization({
      id_balita: Number(selectedToddlerId),
      id_jadwal: Number(selectedScheduleId) || null,
      ...immForm,
    });
    setImmForm((prev) => ({ ...prev, catatan_kipi: "" }));
    setSavedNotice("Catatan imunisasi ditambahkan.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const childImmunizations = immunizations.filter(
    (im) => im.id_balita === Number(selectedToddlerId)
  );

  return (
    <div className="app-shell">
      <Navbar activePage="kader-catat" user={user} onNavigate={onNavigate} onLogout={onLogout} />

      <main className="main-container">
        <section className="page-header">
          <h1>Catat Layanan Posyandu</h1>
          <p>Input presensi, pengukuran antropometri, dan pemberian imunisasi balita.</p>
        </section>

        <article className="card child-selector-card" style={{ marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "16px", fontWeight: 700 }}>Pilih sesi jadwal posyandu</h2>
            <p className="card-subtext">Catatan yang disimpan otomatis terhubung ke jadwal ini.</p>
          </div>
          <select
            className="select-input"
            style={{ maxWidth: "320px" }}
            value={selectedScheduleId}
            onChange={(e) => handleSelectSchedule(Number(e.target.value))}
          >
            {schedules.map((sch) => (
              <option key={sch.id_jadwal} value={sch.id_jadwal}>
                {sch.nama_kegiatan} ({sch.tanggal_label})
              </option>
            ))}
          </select>
        </article>

        <div className="jadwal-layout">
          <article className="card">
            <div className="card-header" style={{ flexWrap: "wrap" }}>
              <div>
                <h2>Daftar kehadiran &amp; penimbangan</h2>
                <p className="card-subtext">Cari nama bayi atau NIK lalu klik catat.</p>
              </div>
              <input
                type="text"
                className="text-input search-input"
                placeholder="Cari nama bayi atau NIK..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>NAMA BALITA &amp; NIK</th>
                    <th>PRESENSI</th>
                    <th>BB / TB</th>
                    <th>STATUS</th>
                    <th>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredToddlers.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "28px 16px" }}>
                        <span className="card-subtext">
                          Balita dengan nama atau NIK &quot;{searchQuery}&quot; tidak ditemukan.
                        </span>
                      </td>
                    </tr>
                  ) : (
                    filteredToddlers.map((child) => {
                      const rec = growthRecords.find(
                        (g) =>
                          g.id_jadwal === Number(selectedScheduleId) &&
                          g.id_balita === child.id_balita
                      );
                      const rowEval =
                        rec && rec.status_presensi !== "Absen" && rec.berat_badan_kg
                          ? evaluateGrowth({
                              toddler: child,
                              activeSchedule,
                              schedules,
                              growthRecords,
                              inputWeight: rec.berat_badan_kg,
                            })
                          : null;
                      const isSelected = child.id_balita === Number(selectedToddlerId);
                      return (
                        <tr key={child.id_balita} className={isSelected ? "is-selected-row" : ""}>
                          <td>
                            <div className="fw-bold">{child.nama_balita}</div>
                            <div className="card-subtext" style={{ fontSize: "12px", marginTop: 0 }}>
                              NIK: {child.nik || "-"}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`status-tag ${
                                rec?.status_presensi === "Hadir" ? "is-hadir" : "is-absen"
                              }`}
                            >
                              {rec?.status_presensi || "Belum dicatat"}
                            </span>
                          </td>
                          <td>
                            {rec?.berat_badan_kg
                              ? `${rec.berat_badan_kg} kg / ${rec.tinggi_badan_cm || "-"} cm`
                              : "-"}
                          </td>
                          <td>
                            {rec?.status_gizi && rec.status_gizi !== "-" ? (
                              <span className={`status-pill ${getStatusPillClass(rec.status_gizi)}`}>
                                {formatStatusWithDelta(rec.status_gizi, rowEval?.deltaGram)}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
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

          <article className="card">
            <div className="card-header-stack">
              <h2>Input data • {activeToddler?.nama_balita || "-"}</h2>
              <p>
                {activeToddler?.nik
                  ? `NIK ${activeToddler.nik} • Usia ${autoEval.ageMonths} bulan`
                  : "Pilih tab untuk mencatat tumbuh kembang atau imunisasi."}
              </p>
            </div>

            <div className="tab-bar is-compact">
              <button
                type="button"
                className={`tab-btn ${formTab === "tumbuh" ? "is-active" : ""}`}
                onClick={() => setFormTab("tumbuh")}
              >
                Tumbuh Kembang
              </button>
              <button
                type="button"
                className={`tab-btn ${formTab === "imunisasi" ? "is-active" : ""}`}
                onClick={() => setFormTab("imunisasi")}
              >
                Imunisasi ({childImmunizations.length})
              </button>
            </div>

            {formTab === "tumbuh" ? (
              <form className="profil-form" onSubmit={handleSubmitGrowth}>
                <div className="form-field">
                  <label htmlFor="cat-presensi">Status presensi</label>
                  <select
                    id="cat-presensi"
                    className="select-input"
                    value={growthForm.status_presensi}
                    onChange={(e) =>
                      setGrowthForm({ ...growthForm, status_presensi: e.target.value })
                    }
                  >
                    <option value="Hadir">Hadir</option>
                    <option value="Susulan">Hadir Susulan</option>
                    <option value="Absen">Absen</option>
                  </select>
                </div>

                {growthForm.status_presensi !== "Absen" && (
                  <>
                    <div className="form-grid-2">
                      <div className="form-field">
                        <label htmlFor="cat-bb">Berat badan (kg)</label>
                        <input
                          id="cat-bb"
                          type="number"
                          step="0.1"
                          min="0"
                          className="text-input"
                          placeholder="Contoh: 10.0"
                          value={growthForm.berat_badan_kg}
                          onChange={(e) =>
                            setGrowthForm({ ...growthForm, berat_badan_kg: e.target.value })
                          }
                          required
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
                          placeholder="Contoh: 78.5"
                          value={growthForm.tinggi_badan_cm}
                          onChange={(e) =>
                            setGrowthForm({ ...growthForm, tinggi_badan_cm: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="auto-calc-box">
                      <div className="auto-calc-header">
                        <span className="session-label" style={{ marginBottom: 0 }}>
                          HASIL PERHITUNGAN OTOMATIS
                        </span>
                        <span className={`status-pill ${getStatusPillClass(autoEval.status)}`}>
                          {autoEval.status}
                        </span>
                      </div>

                      <div className="auto-calc-grid">
                        <div className="auto-calc-item">
                          <span>Target KBM ({autoEval.ageMonths} bln)</span>
                          <strong>
                            {autoEval.targetKbm !== null ? `${autoEval.targetKbm} gram` : "Belum ada"}
                          </strong>
                        </div>
                        <div className="auto-calc-item">
                          <span>BB bulan lalu</span>
                          <strong>
                            {autoEval.prevWeight !== null ? `${autoEval.prevWeight} kg` : "Tidak ada"}
                          </strong>
                        </div>
                        <div className="auto-calc-item">
                          <span>Selisih BB</span>
                          <strong>
                            {autoEval.deltaGram !== null
                              ? `${autoEval.deltaGram > 0 ? "+" : ""}${autoEval.deltaGram} gram`
                              : "-"}
                          </strong>
                        </div>
                      </div>

                      {autoEval.note && <p className="auto-calc-note">{autoEval.note}</p>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="cat-layanan">Tindakan &amp; layanan</label>
                      <input
                        id="cat-layanan"
                        type="text"
                        className="text-input"
                        placeholder="Contoh: Timbang, PMT, vitamin A"
                        value={growthForm.tindakan_layanan}
                        onChange={(e) =>
                          setGrowthForm({ ...growthForm, tindakan_layanan: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="cat-note">Catatan kader (opsional)</label>
                      <input
                        id="cat-note"
                        type="text"
                        className="text-input"
                        placeholder="Catatan konsultasi gizi..."
                        value={growthForm.catatan_kader}
                        onChange={(e) =>
                          setGrowthForm({ ...growthForm, catatan_kader: e.target.value })
                        }
                      />
                    </div>
                  </>
                )}

                {savedNotice && (
                  <p className="save-toast" style={{ marginLeft: 0 }}>
                    {savedNotice}
                  </p>
                )}

                <div>
                  <button type="submit" className="btn-primary">
                    Simpan catatan
                  </button>
                </div>
              </form>
            ) : (
              <div className="stack-col">
                <form className="profil-form" onSubmit={handleSubmitImmunization}>
                  <div className="form-field">
                    <label htmlFor="imm-jenis">Jenis vaksin / Vitamin A</label>
                    <select
                      id="imm-jenis"
                      className="select-input"
                      value={immForm.nama_imunisasi}
                      onChange={(e) =>
                        setImmForm({ ...immForm, nama_imunisasi: e.target.value })
                      }
                    >
                      {MASTER_IMUNISASI.map((vaksin) => (
                        <option key={vaksin} value={vaksin}>
                          {vaksin}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="imm-tgl">Tanggal pemberian</label>
                    <input
                      id="imm-tgl"
                      type="date"
                      className="text-input"
                      value={immForm.tanggal_diberikan}
                      onChange={(e) =>
                        setImmForm({ ...immForm, tanggal_diberikan: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="imm-kipi">Catatan KIPI / keterangan</label>
                    <input
                      id="imm-kipi"
                      type="text"
                      className="text-input"
                      placeholder="Contoh: Tidak ada keluhan"
                      value={immForm.catatan_kipi}
                      onChange={(e) =>
                        setImmForm({ ...immForm, catatan_kipi: e.target.value })
                      }
                    />
                  </div>

                  {savedNotice && (
                    <p className="save-toast" style={{ marginLeft: 0 }}>
                      {savedNotice}
                    </p>
                  )}

                  <div>
                    <button type="submit" className="btn-primary">
                      + Tambah riwayat imunisasi
                    </button>
                  </div>
                </form>

                {childImmunizations.length > 0 && (
                  <div className="imm-mini-list">
                    {childImmunizations.map((item) => (
                      <div key={item.id_riwayat} className="imm-mini-item">
                        <strong>{item.nama_imunisasi}</strong>
                        <span>
                          {item.tanggal_diberikan}
                          {item.catatan_kipi ? ` • ${item.catatan_kipi}` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </article>
        </div>
      </main>
    </div>
  );
}