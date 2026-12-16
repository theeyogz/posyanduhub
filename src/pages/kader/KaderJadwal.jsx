import { useState } from "react";
import HeroHeader from "../../components/HeroHeader";
import AppFooter from "../../components/AppFooter";
import Icon from "../../components/Icon";
import { getSharedScheduleSessions } from "../../utils/toddlerHelpers";
import "../Dashboard.css";

function getBadgeParts(isoDate) {
  if (!isoDate) return { month: "---", day: "--" };
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return { month: "---", day: "--" };
  const month = date.toLocaleDateString("id-ID", { month: "short" }).toUpperCase();
  const day = String(date.getDate()).padStart(2, "0");
  return { month, day };
}

export default function KaderJadwal({
  user,
  schedules,
  notifications = [],
  onUpdateSchedule,
  onAddSchedule,
  onDeleteSchedule,
  onNavigate,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("jadwal");
  const [selectedId, setSelectedId] = useState(schedules[0]?.id_jadwal || null);

  const [newSchedule, setNewSchedule] = useState({
    nama_kegiatan: "",
    tanggal_kegiatan: "",
    waktu_mulai: "08:00",
    waktu_selesai: "11:00",
    nama_lokasi: "Balai Pertemuan RW 03",
    tautan_maps: "https://maps.google.com",
    status_penetapan: "Belum Dipastikan",
  });

  const [newSession, setNewSession] = useState({
    jam_mulai: "08:00",
    jam_selesai: "09:00",
    nama_sesi: "",
    deskripsi: "",
  });

  const activeSchedule = schedules.find((s) => s.id_jadwal === selectedId) || schedules[0];
  const sharedSessions = getSharedScheduleSessions(schedules, activeSchedule);
  const sessionCount = sharedSessions.length;

  const handleToggleConfirm = async (schedule) => {
    const nextStatus =
      schedule.status_penetapan === "Dikonfirmasi" ? "Belum Dipastikan" : "Dikonfirmasi";
    await onUpdateSchedule(schedule.id_jadwal, { status_penetapan: nextStatus });
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!newSchedule.nama_kegiatan.trim() || !newSchedule.tanggal_kegiatan) return;

    const createdId = await onAddSchedule(newSchedule);
    if (createdId) setSelectedId(createdId);
    setNewSchedule({
      nama_kegiatan: "",
      tanggal_kegiatan: "",
      waktu_mulai: "08:00",
      waktu_selesai: "11:00",
      nama_lokasi: "Balai Pertemuan RW 03",
      tautan_maps: "https://maps.google.com",
      status_penetapan: "Belum Dipastikan",
    });
  };

  const handleAddSession = async (e) => {
    e.preventDefault();
    if (!activeSchedule || !newSession.nama_sesi.trim()) return;

    const nextSesiId =
      sharedSessions.reduce((maxId, s) => Math.max(maxId, Number(s.id_sesi) || 0), 0) + 1;

    const updatedSessions = [
      ...sharedSessions,
      {
        id_sesi: nextSesiId,
        jam_mulai: newSession.jam_mulai,
        jam_selesai: newSession.jam_selesai,
        nama_sesi: newSession.nama_sesi.trim(),
        deskripsi: newSession.deskripsi.trim(),
      },
    ];

    await Promise.all(
      schedules.map((sch) => onUpdateSchedule(sch.id_jadwal, { sesi: updatedSessions }))
    );
    setNewSession({ jam_mulai: "09:00", jam_selesai: "11:00", nama_sesi: "", deskripsi: "" });
  };

  const handleDeleteSession = async (idSesi) => {
    if (!activeSchedule) return;
    const updatedSessions = sharedSessions.filter((s) => s.id_sesi !== idSesi);
    await Promise.all(
      schedules.map((sch) => onUpdateSchedule(sch.id_jadwal, { sesi: updatedSessions }))
    );
  };

  const handleDeletePrediction = async (schedule) => {
    if (schedule.status_penetapan === "Dikonfirmasi") return;
    await onDeleteSchedule?.(schedule.id_jadwal);
    if (selectedId === schedule.id_jadwal) {
      const remaining = schedules.filter((s) => s.id_jadwal !== schedule.id_jadwal);
      setSelectedId(remaining[0]?.id_jadwal || null);
    }
  };

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="kader-jadwal"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <div className="hero-pill-badge">
            <Icon name="calendar" size={14} />
            <span>Manajemen Agenda Pelayanan Balita</span>
          </div>
          <h1 className="hero-title">Kelola Jadwal &amp; Sesi Posyandu</h1>
          <p className="hero-subtitle">
            Konfirmasi jadwal bulanan fix dan atur alokasi rekomendasi sesi kedatangan warga RW 03
            agar tertib dan nyaman.
          </p>
        </div>
      </HeroHeader>

      <main className="main-container">
        <div className="stack-col">
          <div className="warga-topbar" style={{ marginBottom: "0" }}>
            <div className="tab-bar" role="tablist" aria-label="Menu Kelola Jadwal Posyandu">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "jadwal"}
                className={`tab-btn ${activeTab === "jadwal" ? "is-active" : ""}`}
                onClick={() => setActiveTab("jadwal")}
              >
                <span>Daftar Jadwal Posyandu</span>
                <span className="tab-count-badge">{schedules.length}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "sesi"}
                className={`tab-btn ${activeTab === "sesi" ? "is-active" : ""}`}
                onClick={() => setActiveTab("sesi")}
              >
                <span>Rekomendasi Sesi</span>
                <span className="tab-count-badge">{sessionCount}</span>
              </button>
            </div>
          </div>

          {activeTab === "jadwal" ? (
            <div className="jadwal-layout kader-jadwal-top">
              <article className="card">
                <div className="card-header">
                  <div>
                    <h2>Daftar Jadwal Posyandu</h2>
                    <p className="card-subtext">
                      Sinkronisasi status penetapan untuk portal warga RW 03
                    </p>
                  </div>
                </div>

                <div className="kader-schedule-list">
                  {schedules.map((sch) => {
                    const isConfirmed = sch.status_penetapan === "Dikonfirmasi";
                    const isSelected = activeSchedule?.id_jadwal === sch.id_jadwal;
                    const { month, day } = getBadgeParts(sch.tanggal_kegiatan);

                    return (
                      <div
                        key={sch.id_jadwal}
                        className={`kader-schedule-row is-stacked ${!isConfirmed ? "is-template" : ""} ${
                          isSelected ? "is-active-item" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="kader-schedule-select"
                          onClick={() => setSelectedId(sch.id_jadwal)}
                        >
                          <div className={`mini-date-badge ${isConfirmed ? "is-plum" : "is-yellow"}`}>
                            <span className="mini-month">{month}</span>
                            <span className="mini-day">{day}</span>
                          </div>
                          <div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                flexWrap: "wrap",
                                marginBottom: "3px",
                              }}
                            >
                              <strong style={{ fontSize: "14px", color: "var(--text-primary)" }}>
                                {sch.nama_kegiatan}
                              </strong>
                              <span className={`soft-pill ${isConfirmed ? "is-plum" : "is-yellow"}`}>
                                &bull; {isConfirmed ? "Fix Ungu" : "Prediksi Kuning"}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#64748b",
                                display: "flex",
                                flexDirection: "column",
                                gap: "2px",
                              }}
                            >
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                <Icon name="clock" size={12} />
                                {sch.tanggal_label} &bull; {sch.waktu_mulai} - {sch.waktu_selesai} WIB
                              </span>
                              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                <Icon name="pin" size={12} />
                                {sch.nama_lokasi}
                              </span>
                            </div>
                          </div>
                        </button>

                        <div className="kader-schedule-actions">
                          <button
                            type="button"
                            className={isConfirmed ? "btn-outline btn-sm" : "btn-primary btn-sm"}
                            onClick={() => handleToggleConfirm(sch)}
                          >
                            {isConfirmed ? "Kembalikan ke Prediksi" : "Konfirmasi Fix"}
                          </button>
                          {!isConfirmed && (
                            <button
                              type="button"
                              className="text-danger-btn"
                              style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                              onClick={() => handleDeletePrediction(sch)}
                              title="Hapus jadwal prediksi"
                            >
                              <Icon name="trash" size={14} />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              <article className="card">
                <div style={{ marginBottom: "10px" }}>
                  <span className="card-title-icon">
                    <Icon name="calendar" size={16} />
                  </span>
                </div>
                <div className="card-header-stack">
                  <h2>Tambah Jadwal / Prediksi Baru</h2>
                  <p>
                    Siapkan template bulanan untuk bulan-bulan berikutnya agar warga dapat
                    merencanakan kunjungan.
                  </p>
                </div>

                <form
                  className="profil-form"
                  style={{ marginBottom: "16px" }}
                  onSubmit={handleCreateSchedule}
                >
                  <div className="form-field">
                    <label htmlFor="sch-name">Nama kegiatan</label>
                    <input
                      id="sch-name"
                      type="text"
                      className="text-input"
                      placeholder="Contoh: Posyandu Rutin Januari 2027"
                      value={newSchedule.nama_kegiatan}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, nama_kegiatan: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="sch-date">Tanggal kegiatan</label>
                    <input
                      id="sch-date"
                      type="date"
                      className="text-input"
                      value={newSchedule.tanggal_kegiatan}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, tanggal_kegiatan: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="sch-start">Waktu mulai</label>
                      <input
                        id="sch-start"
                        type="time"
                        className="text-input"
                        value={newSchedule.waktu_mulai}
                        onChange={(e) =>
                          setNewSchedule({ ...newSchedule, waktu_mulai: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="sch-end">Waktu selesai</label>
                      <input
                        id="sch-end"
                        type="time"
                        className="text-input"
                        value={newSchedule.waktu_selesai}
                        onChange={(e) =>
                          setNewSchedule({ ...newSchedule, waktu_selesai: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="sch-loc">Lokasi</label>
                    <select
                      id="sch-loc"
                      className="select-input"
                      value={newSchedule.nama_lokasi}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, nama_lokasi: e.target.value })
                      }
                    >
                      <option value="Balai Pertemuan RW 03">Balai Pertemuan RW 03</option>
                      <option value="Balai RW 03">Balai RW 03</option>
                      <option value="Posyandu Melati RW 03">Posyandu Melati RW 03</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="sch-status">Status penetapan</label>
                    <select
                      id="sch-status"
                      className="select-input"
                      value={newSchedule.status_penetapan}
                      onChange={(e) =>
                        setNewSchedule({ ...newSchedule, status_penetapan: e.target.value })
                      }
                    >
                      <option value="Belum Dipastikan">Prediksi Bulanan (Kuning)</option>
                      <option value="Dikonfirmasi">Sudah Dikonfirmasi / Fix (Ungu)</option>
                    </select>
                    <span style={{ fontSize: "11px", color: "#64748b" }}>
                      Jadwal bertanda kuning masih estimasi, sedangkan ungu tampil sebagai jadwal
                      tetap di portal ibu.
                    </span>
                  </div>

                  <button type="submit" className="btn-primary btn-full">
                    <Icon name="check" size={15} />
                    <span>Simpan Jadwal</span>
                  </button>
                </form>

                <div className="kader-note-box">
                  <span className="kader-note-icon">
                    <Icon name="bulb" size={15} />
                  </span>
                  <p>
                    <strong>Catatan Kader:</strong> Konfirmasi jadwal fix disarankan H-7 sebelum
                    hari pelaksanaan agar para ibu memiliki waktu persiapan buku KIA.
                  </p>
                </div>
              </article>
            </div>
          ) : (
            <div className="jadwal-layout kader-jadwal-top">
              {activeSchedule ? (
                <article className="card">
                  <div className="card-header" style={{ alignItems: "flex-start" }}>
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginBottom: "4px",
                        }}
                      >
                        <h2>Rekomendasi sesi</h2>
                      </div>
                      <p className="card-subtext">
                        Ditampilkan sebagai panduan waktu kedatangan di halaman ibu balita agar
                        antrean tertib.
                      </p>
                    </div>
                  </div>

                  <div className="session-info-list">
                    {sharedSessions.length === 0 ? (
                      <div className="empty-table-state">
                        <strong>Belum ada sesi rekomendasi</strong>
                        <p>
                          Tambahkan rekomendasi jam kedatangan menggunakan formulir di sebelah kanan.
                        </p>
                      </div>
                    ) : (
                      sharedSessions.map((sesi, idx) => (
                        <div key={sesi.id_sesi} className="session-info-card">
                          <div className="session-info-left">
                            <div className="session-round-icon">
                              <Icon name={idx === 0 ? "syringe" : "scale"} size={15} />
                            </div>
                            <div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  flexWrap: "wrap",
                                  marginBottom: "3px",
                                }}
                              >
                                <strong style={{ fontSize: "13.5px" }}>
                                  {sesi.jam_mulai} - {sesi.jam_selesai} WIB
                                </strong>
                                <span className="soft-pill is-plum">
                                  Sesi {idx + 1} &bull; {sesi.nama_sesi}
                                </span>
                              </div>
                              <p style={{ fontSize: "12px", color: "#64748b" }}>{sesi.deskripsi}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="text-danger-btn"
                            onClick={() => handleDeleteSession(sesi.id_sesi)}
                          >
                            Hapus
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </article>
              ) : (
                <article className="card">
                  <div className="empty-table-state" style={{ margin: "auto 0" }}>
                    <strong>Belum ada jadwal dipilih</strong>
                    <p>Tambahkan jadwal Posyandu terlebih dahulu untuk mengatur rekomendasi sesi.</p>
                  </div>
                </article>
              )}

              <article className="card">
                <div style={{ marginBottom: "10px" }}>
                  <span className="card-title-icon">
                    <Icon name="calendar" size={16} />
                  </span>
                </div>
                <div className="card-header-stack">
                  <h2>Tambah Rekomendasi Sesi</h2>
                  <p>
                    Atur pembagian jam kedatangan agar antrean penimbangan dan imunisasi lebih
                    tertib.
                  </p>
                </div>

                <form
                  className="profil-form card-blush"
                  style={{ padding: "18px", borderRadius: "16px", border: "1px solid #f2dce9" }}
                  onSubmit={handleAddSession}
                >
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="sesi-mulai">Jam mulai</label>
                      <input
                        id="sesi-mulai"
                        type="time"
                        className="text-input"
                        style={{ backgroundColor: "#ffffff" }}
                        value={newSession.jam_mulai}
                        onChange={(e) => setNewSession({ ...newSession, jam_mulai: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="sesi-selesai">Jam selesai</label>
                      <input
                        id="sesi-selesai"
                        type="time"
                        className="text-input"
                        style={{ backgroundColor: "#ffffff" }}
                        value={newSession.jam_selesai}
                        onChange={(e) =>
                          setNewSession({ ...newSession, jam_selesai: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="sesi-nama">Nama sesi</label>
                    <input
                      id="sesi-nama"
                      type="text"
                      className="text-input"
                      style={{ backgroundColor: "#ffffff" }}
                      placeholder="Contoh: Sesi Pagi / Sesi Susulan Booster"
                      value={newSession.nama_sesi}
                      onChange={(e) => setNewSession({ ...newSession, nama_sesi: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="sesi-desc">Keterangan sesi</label>
                    <textarea
                      id="sesi-desc"
                      className="textarea-input"
                      style={{ backgroundColor: "#ffffff" }}
                      placeholder="Contoh: Khusus penimbangan balita baduta dan pembagian vitamin A..."
                      value={newSession.deskripsi}
                      onChange={(e) => setNewSession({ ...newSession, deskripsi: e.target.value })}
                    />
                  </div>

                  <div>
                    <button type="submit" className="btn-primary btn-sm">
                      <span>Simpan Sesi Rekomendasi</span>
                    </button>
                  </div>
                </form>
              </article>
            </div>
          )}
        </div>
      </main>

      <AppFooter variant="kader" />
    </div>
  );
}
