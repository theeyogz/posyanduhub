import { useState } from "react";
import Navbar from "../../components/Navbar";
import "../Dashboard.css";

export default function KaderJadwal({
  user,
  schedules,
  onUpdateSchedule,
  onAddSchedule,
  onNavigate,
  onLogout,
}) {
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

  const handleToggleConfirm = (schedule) => {
    const nextStatus =
      schedule.status_penetapan === "Dikonfirmasi"
        ? "Belum Dipastikan"
        : "Dikonfirmasi";
    onUpdateSchedule(schedule.id_jadwal, { status_penetapan: nextStatus });
  };

  const handleCreateSchedule = (e) => {
    e.preventDefault();
    if (!newSchedule.nama_kegiatan.trim() || !newSchedule.tanggal_kegiatan) return;

    const createdId = onAddSchedule(newSchedule);
    setSelectedId(createdId);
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

  const handleAddSession = (e) => {
    e.preventDefault();
    if (!activeSchedule || !newSession.nama_sesi.trim()) return;

    const updatedSessions = [
      ...(activeSchedule.sesi || []),
      {
        id_sesi: Date.now(),
        jam_mulai: newSession.jam_mulai,
        jam_selesai: newSession.jam_selesai,
        nama_sesi: newSession.nama_sesi.trim(),
        deskripsi: newSession.deskripsi.trim(),
      },
    ];

    onUpdateSchedule(activeSchedule.id_jadwal, { sesi: updatedSessions });
    setNewSession({ jam_mulai: "09:00", jam_selesai: "11:00", nama_sesi: "", deskripsi: "" });
  };

  const handleDeleteSession = (idSesi) => {
    if (!activeSchedule) return;
    const updatedSessions = (activeSchedule.sesi || []).filter((s) => s.id_sesi !== idSesi);
    onUpdateSchedule(activeSchedule.id_jadwal, { sesi: updatedSessions });
  };

  return (
    <div className="app-shell">
      <Navbar activePage="kader-jadwal" user={user} onNavigate={onNavigate} onLogout={onLogout} />

      <main className="main-container">
        <section className="page-header">
          <h1>Kelola Jadwal &amp; Sesi</h1>
          <p>Konfirmasi prediksi bulanan menjadi jadwal fix dan atur rekomendasi sesi kedatangan.</p>
        </section>

        <div className="jadwal-layout">
          <div className="stack-col">
            <article className="card">
              <div className="card-header">
                <h2>Daftar jadwal posyandu</h2>
                <span className="card-subtext">{schedules.length} jadwal tersimpan</span>
              </div>

              <div className="kader-schedule-list">
                {schedules.map((sch) => {
                  const isConfirmed = sch.status_penetapan === "Dikonfirmasi";
                  const isSelected = activeSchedule?.id_jadwal === sch.id_jadwal;
                  return (
                    <div
                      key={sch.id_jadwal}
                      className={`kader-schedule-row ${isSelected ? "is-active-item" : ""}`}
                    >
                      <button
                        type="button"
                        className="kader-schedule-select"
                        onClick={() => setSelectedId(sch.id_jadwal)}
                      >
                        <div className="kader-schedule-head">
                          <strong>{sch.nama_kegiatan}</strong>
                          <span className={`kader-badge ${isConfirmed ? "is-plum" : "is-yellow"}`}>
                            {isConfirmed ? "Fix (Ungu)" : "Prediksi (Kuning)"}
                          </span>
                        </div>
                        <p className="kader-schedule-meta">
                          {sch.tanggal_label} • {sch.waktu_mulai} - {sch.waktu_selesai} WIB • {sch.nama_lokasi}
                        </p>
                      </button>

                      <button
                        type="button"
                        className={isConfirmed ? "btn-outline btn-sm" : "btn-primary btn-sm"}
                        onClick={() => handleToggleConfirm(sch)}
                      >
                        {isConfirmed ? "Kembalikan ke prediksi" : "Konfirmasi fix"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>

            {activeSchedule && (
              <article className="card">
                <div className="card-header-stack">
                  <h2>Rekomendasi sesi • {activeSchedule.nama_kegiatan}</h2>
                  <p>Ditampilkan sebagai panduan informasi (read-only) di halaman ibu.</p>
                </div>

                <div className="session-info-list" style={{ marginBottom: "18px" }}>
                  {(activeSchedule.sesi || []).length === 0 ? (
                    <p className="card-subtext">Belum ada sesi rekomendasi untuk jadwal ini.</p>
                  ) : (
                    activeSchedule.sesi.map((sesi) => (
                      <div key={sesi.id_sesi} className="session-info-card is-with-action">
                        <div>
                          <div className="session-info-title">
                            <strong>
                              {sesi.jam_mulai} – {sesi.jam_selesai} WIB
                            </strong>
                            <span className="session-info-badge">{sesi.nama_sesi}</span>
                          </div>
                          <p>{sesi.deskripsi}</p>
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

                <form className="profil-form" onSubmit={handleAddSession}>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="sesi-mulai">Jam mulai</label>
                      <input
                        id="sesi-mulai"
                        type="time"
                        className="text-input"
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
                        value={newSession.jam_selesai}
                        onChange={(e) => setNewSession({ ...newSession, jam_selesai: e.target.value })}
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
                      placeholder="Contoh: Sesi pagi"
                      value={newSession.nama_sesi}
                      onChange={(e) => setNewSession({ ...newSession, nama_sesi: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="sesi-desc">Keterangan sesi</label>
                    <input
                      id="sesi-desc"
                      type="text"
                      className="text-input"
                      placeholder="Contoh: Untuk balita yang butuh imunisasi"
                      value={newSession.deskripsi}
                      onChange={(e) => setNewSession({ ...newSession, deskripsi: e.target.value })}
                    />
                  </div>

                  <div>
                    <button type="submit" className="btn-primary btn-sm">
                      + Tambah sesi rekomendasi
                    </button>
                  </div>
                </form>
              </article>
            )}
          </div>

          <article className="card">
            <div className="card-header-stack">
              <h2>Tambah jadwal / prediksi baru</h2>
              <p>Siapkan template bulanan untuk bulan-bulan berikutnya.</p>
            </div>

            <form className="profil-form" onSubmit={handleCreateSchedule}>
              <div className="form-field">
                <label htmlFor="sch-name">Nama kegiatan</label>
                <input
                  id="sch-name"
                  type="text"
                  className="text-input"
                  placeholder="Contoh: Posyandu Rutin Januari 2027"
                  value={newSchedule.nama_kegiatan}
                  onChange={(e) => setNewSchedule({ ...newSchedule, nama_kegiatan: e.target.value })}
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
                  onChange={(e) => setNewSchedule({ ...newSchedule, tanggal_kegiatan: e.target.value })}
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
                    onChange={(e) => setNewSchedule({ ...newSchedule, waktu_mulai: e.target.value })}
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
                    onChange={(e) => setNewSchedule({ ...newSchedule, waktu_selesai: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="sch-loc">Lokasi</label>
                <input
                  id="sch-loc"
                  type="text"
                  className="text-input"
                  value={newSchedule.nama_lokasi}
                  onChange={(e) => setNewSchedule({ ...newSchedule, nama_lokasi: e.target.value })}
                  required
                />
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
                  <option value="Belum Dipastikan">Prediksi bulanan (Kuning)</option>
                  <option value="Dikonfirmasi">Sudah dikonfirmasi / Fix (Ungu)</option>
                </select>
              </div>

              <div>
                <button type="submit" className="btn-primary">
                  Simpan jadwal
                </button>
              </div>
            </form>
          </article>
        </div>
      </main>
    </div>
  );
}