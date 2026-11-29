import { useState } from "react";
import Navbar from "../../components/Navbar";
import "../Dashboard.css";

const HARI_H_OPTIONS = ["Belum dibuka", "Dibuka", "Ditunda", "Selesai"];

export default function KaderBeranda({
  user,
  users,
  toddlers,
  schedules,
  growthRecords,
  onUpdateSchedule,
  onNavigate,
  onLogout,
}) {
  const activeSchedule =
    schedules.find((s) => s.status_penetapan === "Dikonfirmasi") || schedules[0];

  const [delayTime, setDelayTime] = useState(activeSchedule?.perkiraan_buka_baru || "09.00");
  const [delayReason, setDelayReason] = useState(activeSchedule?.keterangan_status || "");
  const [savedNotice, setSavedNotice] = useState(false);

  const ibuCount = users.filter((u) => u.role === "ibu").length;
  const unconfirmedCount = schedules.filter(
    (s) => s.status_penetapan !== "Dikonfirmasi"
  ).length;
  const recordedCount = activeSchedule
    ? growthRecords.filter((g) => g.id_jadwal === activeSchedule.id_jadwal).length
    : 0;

  const handleStatusChange = (status) => {
    if (!activeSchedule) return;
    onUpdateSchedule(activeSchedule.id_jadwal, {
      status_hari_h: status,
      perkiraan_buka_baru: status === "Ditunda" ? delayTime : "",
      keterangan_status: status === "Ditunda" ? delayReason : "",
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleSaveDelayDetail = (e) => {
    e.preventDefault();
    if (!activeSchedule) return;
    onUpdateSchedule(activeSchedule.id_jadwal, {
      status_hari_h: "Ditunda",
      perkiraan_buka_baru: delayTime,
      keterangan_status: delayReason,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="app-shell">
      <Navbar activePage="kader-beranda" user={user} onNavigate={onNavigate} onLogout={onLogout} />

      <main className="main-container">
        <section className="page-header">
          <h1>Halo, {user?.name || "Kader"}</h1>
          <p>Ringkasan operasional Posyandu RW 03 dan kontrol kegiatan hari H.</p>
        </section>

        <section className="kader-stats-grid">
          <article className="card stat-card">
            <div className="card-header">
              <h2>Ibu terdaftar</h2>
              <button type="button" className="card-link" onClick={() => onNavigate("kader-warga")}>
                Kelola →
              </button>
            </div>
            <div className="stat-body">
              <div className="stat-metric">
                <span className="stat-number">{ibuCount}</span>
                <span className="stat-unit">akun aktif</span>
              </div>
            </div>
          </article>

          <article className="card stat-card">
            <div className="card-header">
              <h2>Balita aktif</h2>
              <button type="button" className="card-link" onClick={() => onNavigate("kader-warga")}>
                Daftar →
              </button>
            </div>
            <div className="stat-body">
              <div className="stat-metric">
                <span className="stat-number">{toddlers.length}</span>
                <span className="stat-unit">anak</span>
              </div>
            </div>
          </article>

          <article className="card stat-card">
            <div className="card-header">
              <h2>Progres layanan</h2>
              <button type="button" className="card-link" onClick={() => onNavigate("kader-catat")}>
                Catat →
              </button>
            </div>
            <div className="stat-body">
              <div className="stat-metric">
                <span className="stat-number">{recordedCount}</span>
                <span className="stat-unit">dari {toddlers.length} balita</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${toddlers.length ? (recordedCount / toddlers.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </article>

          <article className="card stat-card">
            <div className="card-header">
              <h2>Prediksi jadwal</h2>
              <button type="button" className="card-link" onClick={() => onNavigate("kader-jadwal")}>
                Konfirmasi →
              </button>
            </div>
            <div className="stat-body">
              <div className="stat-metric">
                <span className="stat-number">{unconfirmedCount}</span>
                <span className="stat-unit">belum dikonfirmasi</span>
              </div>
            </div>
          </article>
        </section>

        <section className="grid-main">
          {activeSchedule && (
            <article className="card">
              <div className="card-header">
                <div>
                  <h2>Kontrol status hari H</h2>
                  <p className="card-subtext">
                    {activeSchedule.nama_kegiatan} • {activeSchedule.tanggal_label}
                  </p>
                </div>
                <span
                  className={`kader-badge ${
                    activeSchedule.status_hari_h === "Ditunda"
                      ? "is-yellow"
                      : "is-plum"
                  }`}
                >
                  {activeSchedule.status_hari_h}
                </span>
              </div>

              <div className="status-btn-group">
                {HARI_H_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`status-choice-btn ${
                      activeSchedule.status_hari_h === status ? "is-active" : ""
                    }`}
                    onClick={() => handleStatusChange(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {activeSchedule.status_hari_h === "Ditunda" && (
                <form className="delay-form-box" onSubmit={handleSaveDelayDetail}>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="delay-time">Perkiraan buka baru (WIB)</label>
                      <input
                        id="delay-time"
                        type="time"
                        className="text-input"
                        value={delayTime}
                        onChange={(e) => setDelayTime(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="delay-reason">Alasan penundaan</label>
                      <input
                        id="delay-reason"
                        type="text"
                        className="text-input"
                        placeholder="Contoh: Menunggu nakes dari Puskesmas"
                        value={delayReason}
                        onChange={(e) => setDelayReason(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div style={{ marginTop: "12px" }}>
                    <button type="submit" className="btn-primary btn-sm">
                      Simpan info penundaan
                    </button>
                  </div>
                </form>
              )}

              {savedNotice && (
                <p className="save-toast" style={{ marginLeft: 0, marginTop: "12px" }}>
                  Status hari H diperbarui dan tampil di sisi ibu.
                </p>
              )}
            </article>
          )}

          <article className="card">
            <div className="card-header-stack">
              <h2>Aksi cepat kader</h2>
              <p>Pintasan tugas rutin sebelum dan saat hari Posyandu.</p>
            </div>

            <div className="quick-action-stack">
              <button
                type="button"
                className="quick-action-btn"
                onClick={() => onNavigate("kader-warga")}
              >
                <div>
                  <strong>Daftarkan ibu &amp; balita baru</strong>
                  <span>Buat akun nomor kontak dan tambahkan data anak</span>
                </div>
                <span>→</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => onNavigate("kader-jadwal")}
              >
                <div>
                  <strong>Konfirmasi jadwal &amp; atur sesi</strong>
                  <span>Tetapkan tanggal jadwal dan rekomendasi sesi</span>
                </div>
                <span>→</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={() => onNavigate("kader-catat")}
              >
                <div>
                  <strong>Input timbang, presensi &amp; imunisasi</strong>
                  <span>Catat BB, TB, status pertumbuhan, dan riwayat vaksin</span>
                </div>
                <span>→</span>
              </button>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}