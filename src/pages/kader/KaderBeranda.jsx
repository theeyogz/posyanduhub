import { useState } from "react";
import HeroHeader from "../../components/HeroHeader";
import AppFooter from "../../components/AppFooter";
import Icon from "../../components/Icon";
import { getDateBadgeParts } from "../../utils/toddlerHelpers";
import "../Dashboard.css";

const HARI_H_OPTIONS = ["Belum dibuka", "Dibuka", "Ditunda", "Selesai"];

const STATUS_MESSAGES = {
  "Belum dibuka": "Posyandu belum dibuka. Pastikan petugas dan perlengkapan sudah siap.",
  Dibuka: "Posyandu sedang dibuka! Pelayanan penimbangan dan imunisasi berjalan aktif.",
  Ditunda: "Posyandu ditunda sementara. Lengkapi perkiraan jam buka baru di bawah.",
  Selesai: "Kegiatan Posyandu hari ini telah selesai. Terima kasih atas dedikasi kader RW 03.",
};

export default function KaderBeranda({
  user,
  users,
  toddlers,
  schedules,
  growthRecords,
  notifications = [],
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
  const unconfirmedSchedules = schedules.filter((s) => s.status_penetapan !== "Dikonfirmasi");
  const unconfirmedCount = unconfirmedSchedules.length;
  const nextPredictionLabel = unconfirmedSchedules[0]?.tanggal_kegiatan
    ? getDateBadgeParts(unconfirmedSchedules[0].tanggal_kegiatan).monthYear
    : "Semua Fix";
  const recordedCount = activeSchedule
    ? growthRecords.filter((g) => g.id_jadwal === activeSchedule.id_jadwal).length
    : 0;
  const progressPct = toddlers.length ? Math.round((recordedCount / toddlers.length) * 100) : 0;
  const waitingCount = Math.max(0, toddlers.length - recordedCount);

  const handleStatusChange = async (status) => {
    if (!activeSchedule) return;
    await onUpdateSchedule(activeSchedule.id_jadwal, {
      status_hari_h: status,
      perkiraan_buka_baru: status === "Ditunda" ? delayTime : "",
      keterangan_status: status === "Ditunda" ? delayReason : "",
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleSaveDelayDetail = async (e) => {
    e.preventDefault();
    if (!activeSchedule) return;
    await onUpdateSchedule(activeSchedule.id_jadwal, {
      status_hari_h: "Ditunda",
      perkiraan_buka_baru: delayTime,
      keterangan_status: delayReason,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="kader-beranda"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
        hasOverlap
      >
        <div className="hero-left">
          <div className="hero-pill-badge">
            <span className="hero-pill-dot" />
            <span>Hari Pelaksanaan Kegiatan Posyandu</span>
          </div>
          <h1 className="hero-title">Halo, {user?.name || "Kader Rina"}</h1>
          <p className="hero-subtitle">
            Ringkasan operasional Posyandu Balita RW 03 &amp; kendali kegiatan Hari H. Pantau
            antrean, catat pengukuran KMS, dan pastikan tidak ada balita tertinggal.
          </p>
          <div className="hero-meta-row">
            <span className="hero-meta-chip">
              <Icon name="calendar" size={14} />
              {activeSchedule?.tanggal_label || "Kamis, 15 Oktober 2026"}
            </span>
            <span className="hero-meta-chip">
              <Icon name="pin" size={14} />
              {activeSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
            </span>
            <span className="hero-meta-chip is-yellow">
              &bull; {activeSchedule?.status_hari_h || "Belum Dibuka"}
            </span>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container is-overlap">
        <section className="kpi-overlap-grid">
          <article className="kpi-card is-green">
            <div className="kpi-top">
              <span className="kpi-label">IBU TERDAFTAR</span>
              <span className="kpi-icon-badge is-green">
                <Icon name="user" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number">{ibuCount}</span>
              <span className="kpi-unit">akun aktif RW 03</span>
            </div>
          </article>

          <article className="kpi-card is-blue">
            <div className="kpi-top">
              <span className="kpi-label">BALITA AKTIF</span>
              <span className="kpi-icon-badge is-blue">
                <Icon name="smile" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number">{toddlers.length}</span>
              <span className="kpi-unit">anak tercatat KMS</span>
            </div>
          </article>

          <article className="kpi-card is-plum">
            <div className="kpi-top">
              <span className="kpi-label">PROGRES LAYANAN</span>
              <span className="kpi-icon-badge is-plum">
                <Icon name="chart-bar" size={16} />
              </span>
            </div>
            <div>
              <div className="kpi-metric-row" style={{ marginBottom: "8px" }}>
                <span className="kpi-number">{recordedCount}</span>
                <span className="kpi-unit">dari {toddlers.length} balita ditimbang</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <div className="kpi-bottom">
              <strong style={{ color: "var(--plum-primary)" }}>{progressPct}% Tercapai</strong>
              <span>{waitingCount} Balita Menunggu</span>
            </div>
          </article>

          <article className="kpi-card is-amber">
            <div className="kpi-top">
              <span className="kpi-label">PREDIKSI JADWAL</span>
              <span className="kpi-icon-badge is-amber">
                <Icon name="calendar" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number">{unconfirmedCount}</span>
              <span className="kpi-unit">belum dikonfirmasi</span>
            </div>
            <div className="kpi-bottom">
              <span className="soft-pill is-yellow">
                <Icon name="clock" size={12} />
                {nextPredictionLabel}
              </span>
              <span>{unconfirmedCount > 0 ? "Perlu Review" : "Terkonfirmasi"}</span>
            </div>
          </article>
        </section>

        <section className="jadwal-layout kader-beranda-grid">
          <div className="stack-col">
            {activeSchedule && (
              <article className="card">
                <div className="card-header">
                  <div>
                    <h2>Kontrol Status Hari H</h2>
                    <p className="card-subtext">
                      {activeSchedule.nama_kegiatan} &bull; {activeSchedule.tanggal_label}
                    </p>
                  </div>
                  <span
                    className={`soft-pill ${
                      activeSchedule.status_hari_h === "Ditunda" ? "is-yellow" : "is-plum"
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

                <div className="status-info-strip">
                  {STATUS_MESSAGES[activeSchedule.status_hari_h] || STATUS_MESSAGES["Belum dibuka"]}
                </div>

                {activeSchedule.status_hari_h === "Ditunda" && (
                  <form
                    onSubmit={handleSaveDelayDetail}
                    style={{
                      marginTop: "14px",
                      padding: "16px",
                      borderRadius: "14px",
                      backgroundColor: "#fffbeb",
                      border: "1px dashed #fbbf24",
                    }}
                  >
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
                  <p className="save-toast" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                    <Icon name="check" size={14} />
                    Status hari H diperbarui dan tampil di portal ibu.
                  </p>
                )}
              </article>
            )}
          </div>

          <div className="stack-col">
            <article className="card">
              <div style={{ marginBottom: "10px" }}>
                <span className="soft-pill is-yellow">
                  <Icon name="zap" size={12} />
                  Navigasi Tugas Prioritas
                </span>
              </div>
              <div className="card-header-stack">
                <h2>Aksi Cepat Rutin Kader</h2>
                <p>Pintasan tugas rutin sebelum dan saat hari Posyandu.</p>
              </div>

              <div className="quick-action-stack">
                <button
                  type="button"
                  className="quick-action-btn"
                  onClick={() => onNavigate("kader-warga")}
                >
                  <div className="quick-action-icon is-plum">
                    <Icon name="user-plus" size={17} />
                  </div>
                  <div className="quick-action-text">
                    <strong>Daftarkan Ibu &amp; Balita Baru</strong>
                    <span>Buat akun kontak warga &amp; input data anak ke KMS digital.</span>
                  </div>
                  <span className="quick-chevron">&rsaquo;</span>
                </button>

                <button
                  type="button"
                  className="quick-action-btn"
                  onClick={() => onNavigate("kader-jadwal")}
                >
                  <div className="quick-action-icon is-amber">
                    <Icon name="calendar" size={17} />
                  </div>
                  <div className="quick-action-text">
                    <strong>Konfirmasi Jadwal &amp; Sesi</strong>
                    <span>Tetapkan tanggal pasti jadwal November &amp; rekomendasi sesi.</span>
                  </div>
                  <span className="quick-chevron">&rsaquo;</span>
                </button>

                <button
                  type="button"
                  className="quick-action-btn"
                  onClick={() => onNavigate("kader-catat")}
                >
                  <div className="quick-action-icon is-green">
                    <Icon name="scale" size={17} />
                  </div>
                  <div className="quick-action-text">
                    <strong>Input Timbang &amp; Imunisasi</strong>
                    <span>Catat BB, TB, presensi, dan riwayat imunisasi balita.</span>
                  </div>
                  <span className="quick-chevron">&rsaquo;</span>
                </button>
              </div>
            </article>
          </div>
        </section>
      </main>

      <AppFooter variant="kader" />
    </div>
  );
}
