import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  calculateAgeMonths,
  getChildOptionsForUser,
  getCountdownLabel,
  getGrowthTimelineForChild,
  getNextConfirmedSchedule,
  getSharedScheduleSessions,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import {
  getChildAgendaItems,
  getChildChecklistTemplate,
  getChildSupplementBanner,
} from "../utils/kiaRules";
import "./Dashboard.css";

export default function Kunjungan({
  user,
  schedules = [],
  toddlers = [],
  growthRecords = [],
  immunizations = [],
  selectedChildId,
  checklistByChild = {},
  onToggleChecklist,
  notifications = [],
  onNavigate,
  onLogout,
}) {
  const childOptions = getChildOptionsForUser(toddlers, user);
  const activeChild = resolveActiveChild(childOptions, selectedChildId);
  const activeSchedule = getNextConfirmedSchedule(schedules);
  const ageMonths = calculateAgeMonths(
    activeChild.tanggal_lahir,
    activeSchedule?.tanggal_kegiatan
  );

  const timeline = getGrowthTimelineForChild(growthRecords, schedules, activeChild.id_balita);
  const latestGrowth = timeline.latestMeasured;
  const childImmunizations = immunizations.filter(
    (im) => im.id_balita === activeChild.id_balita
  );

  const childSavedMap = checklistByChild[String(activeChild.id_balita)] || {};
  const checklist = getChildChecklistTemplate({
    ageMonths,
    latestGrowth,
    childImmunizations,
  }).map((item) => ({
    ...item,
    checked:
      childSavedMap[item.id] !== undefined ? childSavedMap[item.id] : item.defaultChecked,
  }));

  const supplementBanner = getChildSupplementBanner({
    ageMonths,
    scheduleIsoDate: activeSchedule?.tanggal_kegiatan,
  });

  const agendaSpecial = getChildAgendaItems({
    ageMonths,
    latestGrowth,
    childImmunizations,
  });

  const readyCount = checklist.filter((item) => item.checked).length;
  const progressPercent = checklist.length > 0 ? (readyCount / checklist.length) * 100 : 0;

  const scheduleSessions = getSharedScheduleSessions(schedules, activeSchedule);
  const countdownText =
    activeSchedule?.status_hari_h === "Dibuka"
      ? "Sedang Dibuka"
      : activeSchedule?.status_hari_h === "Ditunda"
      ? `Ditunda${activeSchedule.perkiraan_buka_baru ? ` ke ${activeSchedule.perkiraan_buka_baru} WIB` : ""}`
      : activeSchedule?.status_hari_h === "Selesai"
      ? "Sesi Selesai"
      : getCountdownLabel(activeSchedule?.tanggal_kegiatan);

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="kunjungan"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <div
            className="hero-pill-badge"
            style={{
              backgroundColor: "rgba(250, 204, 21, 0.22)",
              borderColor: "rgba(250, 204, 21, 0.45)",
              color: "#fef08a",
            }}
          >
            <span className="hero-pill-dot" />
            <span>{countdownText}</span>
          </div>
          <h1 className="hero-title">Persiapan Kunjungan</h1>
          <p className="hero-subtitle">
            Pastikan perlengkapan si kecil lengkap sebelum berangkat ke{" "}
            {activeSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}.
          </p>
          <div className="hero-meta-row">
            <span className="hero-meta-chip">
              <Icon name="calendar" size={14} />
              {activeSchedule?.tanggal_label || "Belum ada jadwal fix"}
            </span>
            <span className="hero-meta-chip">
              <Icon name="clock" size={14} />
              {activeSchedule
                ? `${activeSchedule.waktu_mulai} - ${activeSchedule.waktu_selesai} WIB`
                : "-"}
            </span>
            <span className="hero-meta-chip">
              <Icon name="pin" size={14} />
              {activeSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
            </span>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-glass-card" style={{ minWidth: "235px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="child-avatar" style={{ width: 40, height: 40, fontSize: 15 }}>
                {activeChild.nama_balita.charAt(0).toUpperCase()}
              </div>
              <div>
                <span className="hero-glass-label">PROFIL BALITA</span>
                <strong style={{ fontSize: "14px" }}>{activeChild.nama_balita}</strong>
                <span style={{ display: "block", fontSize: "11px", color: "rgba(255,255,255,0.78)" }}>
                  {ageMonths} Bulan
                </span>
              </div>
            </div>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container">
        {activeSchedule?.status_hari_h === "Ditunda" ? (
          <div className="alert-strip">
            <div className="alert-strip-left">
              <div className="alert-strip-icon">
                <Icon name="megaphone" size={17} />
              </div>
              <div>
                <strong>
                  Informasi Penundaan Hari H
                  {activeSchedule.perkiraan_buka_baru
                    ? ` — Perkiraan buka ${activeSchedule.perkiraan_buka_baru} WIB`
                    : ""}
                </strong>
                <span>
                  {activeSchedule.keterangan_status ||
                    "Kader RW 03 sedang menyesuaikan waktu pembukaan sesi."}
                </span>
              </div>
            </div>
            <span className="soft-pill is-yellow">Ditunda</span>
          </div>
        ) : (
          <div className="alert-strip">
            <div className="alert-strip-left">
              <div className="alert-strip-icon">
                <Icon name="megaphone" size={17} />
              </div>
              <div>
                <strong>
                  {activeSchedule?.nama_kegiatan || "Belum ada jadwal posyandu"}
                </strong>
                <span>
                  Status Hari H:{" "}
                  <strong>{activeSchedule?.status_hari_h || "Belum dibuka"}</strong>
                </span>
              </div>
            </div>
            <span className="soft-pill is-plum">
              {activeSchedule?.status_hari_h || "Belum dibuka"}
            </span>
          </div>
        )}

        <div className="prep-layout">
          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="clipboard-check" size={16} />
                </span>
                <div>
                  <h2>Daftar Kelengkapan Bawaan</h2>
                  <p className="card-subtext">
                    Centang barang yang sudah siap dimasukkan tas posyandu.
                  </p>
                </div>
              </div>
              <span className="soft-pill is-plum">
                {readyCount} dari {checklist.length} Siap
              </span>
            </div>

            <div className="progress-track" style={{ marginBottom: "14px" }}>
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>

            <div className="checklist-stack">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className={`checklist-row ${item.checked ? "is-checked" : ""}`}
                >
                  <div className="checklist-left">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() =>
                        onToggleChecklist?.(activeChild.id_balita, item.id, item.checked)
                      }
                      className="custom-checkbox"
                    />
                    <div>
                      <span className="checklist-label">{item.label}</span>
                      <span className="checklist-sub">{item.desc}</span>
                    </div>
                  </div>
                  <span className={`soft-pill ${item.tagTone || "is-plum"}`}>{item.badge}</span>
                </label>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header-stack">
              <h2>Panduan &amp; Agenda Khusus</h2>
              <p>Diselaraskan dengan usia {activeChild.nama_balita} ({ageMonths} bulan).</p>
            </div>

            <div
              style={{
                backgroundColor: supplementBanner.bgColor,
                border: `1px solid ${supplementBanner.borderColor}`,
                borderRadius: "14px",
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: supplementBanner.iconBg,
                  color: supplementBanner.iconColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon name={supplementBanner.icon} size={18} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "13px" }}>{supplementBanner.title}</strong>
                  <span className={`soft-pill ${supplementBanner.badgeTone}`}>
                    {supplementBanner.badge}
                  </span>
                </div>
                <p style={{ fontSize: "11.5px", color: supplementBanner.textColor, marginTop: "2px" }}>
                  {supplementBanner.desc}
                </p>
              </div>
            </div>

            <div
              style={{
                fontSize: "10.5px",
                fontWeight: 800,
                letterSpacing: "0.05em",
                color: "#64748b",
                marginBottom: "10px",
              }}
            >
              AGENDA KUNJUNGAN BULAN INI
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {agendaSpecial.map((item) => (
                <div key={item.title} className="suplemen-card-item">
                  <span className="card-title-icon" style={{ width: 28, height: 28 }}>
                    <Icon name={item.icon} size={14} />
                  </span>
                  <div>
                    <strong style={{ display: "block", fontSize: "13px" }}>{item.title}</strong>
                    <span style={{ fontSize: "11.5px", color: "#64748b" }}>{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="clock" size={16} />
                </span>
                <div>
                  <h2>Rekomendasi Waktu Kedatangan</h2>
                </div>
              </div>
              <span className="soft-pill is-plum">{scheduleSessions.length} Sesi Tersedia</span>
            </div>

            {scheduleSessions.length === 0 ? (
              <div className="empty-table-state">
                <strong>Belum ada sesi rekomendasi</strong>
                <p>
                  Kader belum menambahkan pembagian jam sesi untuk{" "}
                  {activeSchedule?.nama_kegiatan || "jadwal ini"}.
                </p>
              </div>
            ) : (
              <div className="session-2col" style={{ marginBottom: 0 }}>
                {scheduleSessions.map((sesi, idx) => (
                  <div key={sesi.id_sesi} className="session-select-card">
                    <div className="session-select-top">
                      <span className="soft-pill is-slate">Sesi {idx + 1}</span>
                    </div>
                    <div className="session-time-lg">
                      <span>
                        {sesi.jam_mulai} - {sesi.jam_selesai}
                      </span>
                      <span className="session-time-unit">WIB</span>
                    </div>
                    <div className="session-card-title">{sesi.nama_sesi}</div>
                    <p className="session-card-desc">
                      {sesi.deskripsi || "Sesuai jadwal pelayanan kader posyandu RW 03."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="pin" size={16} />
                </span>
                <h2>Lokasi Posyandu</h2>
              </div>
              <span className="soft-pill is-plum">RW 03</span>
            </div>

            <div className="map-preview-box">
              <svg viewBox="0 0 360 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
                <rect width="360" height="150" fill="#e2e8f0" />
                <path d="M0 40 L360 95" stroke="#ffffff" strokeWidth="14" />
                <path d="M110 0 L155 150" stroke="#ffffff" strokeWidth="12" />
                <path d="M240 0 L210 150" stroke="#f8fafc" strokeWidth="8" />
                <rect x="45" y="15" width="44" height="24" rx="4" fill="#cbd5e1" />
                <rect x="168" y="34" width="52" height="30" rx="4" fill="#fca5a5" />
                <rect x="260" y="90" width="60" height="32" rx="4" fill="#bbf7d0" />
                <circle cx="192" cy="48" r="14" fill="rgba(125, 29, 102, 0.22)" />
                <path
                  d="M192 26 C184 26 178 32 178 40 C178 50 192 62 192 62 C192 62 206 50 206 40 C206 32 200 26 192 26 Z"
                  fill="#7d1d66"
                />
                <circle cx="192" cy="40" r="4.5" fill="#facc15" />
              </svg>
              <div className="map-badge-overlay">
                <Icon name="hospital" size={14} />
                <span>{activeSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}</span>
              </div>
            </div>

            <strong style={{ display: "block", fontSize: "13.5px", marginBottom: "2px" }}>
              {activeSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
            </strong>
            <p className="card-subtext" style={{ marginBottom: "12px" }}>
              {activeSchedule?.alamat_lokasi || "Lingkungan RW 03"}
            </p>

            <button
              type="button"
              className="btn-soft-pink btn-full"
              style={{ marginTop: "auto" }}
              onClick={() =>
                window.open(activeSchedule?.tautan_maps || "https://maps.google.com", "_blank")
              }
            >
              <Icon name="pin" size={15} />
              <span>Buka di Google Maps</span>
            </button>
          </article>
        </div>

        <div className="support-bottom-bar">
          <div className="support-ks-badge">KS</div>
          <div>
            <strong style={{ display: "block", fontSize: "13px" }}>
              Butuh bantuan atau kendala hadir?
            </strong>
            <span style={{ fontSize: "12px", color: "#64748b" }}>
              Hubungi Kader Sie Kesehatan RW 03 di Balai Pertemuan RW 03 sebelum hari pelaksanaan.
            </span>
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
