import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  buildGoogleCalendarUrl,
  buildSparklineCoords,
  calculateAgeMonths,
  getChildOptionsForUser,
  getCountdownLabel,
  getDateBadgeParts,
  getGrowthTimelineForChild,
  getNextConfirmedSchedule,
  getSharedScheduleSessions,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import { getChildAgendaItems, getChildChecklistTemplate } from "../utils/kiaRules";
import "./Dashboard.css";

export default function Beranda({
  user,
  schedules = [],
  toddlers = [],
  growthRecords = [],
  immunizations = [],
  selectedChildId,
  checklistByChild = {},
  onToggleChecklist,
  notifications = [],
  onSelectChild,
  onNavigate,
  onLogout,
}) {
  const [calSaved, setCalSaved] = useState(false);

  const displayName = user?.name || "Ibu";
  const shortName = displayName.startsWith("Ibu ") ? displayName.replace("Ibu ", "Bu ") : displayName;

  const childOptions = getChildOptionsForUser(toddlers, user);
  const activeChild = resolveActiveChild(childOptions, selectedChildId);
  const childFullName = activeChild.nama_balita;

  const nextSchedule = getNextConfirmedSchedule(schedules);
  const sharedSessions = getSharedScheduleSessions(schedules, nextSchedule);
  const scheduleBadge = getDateBadgeParts(nextSchedule?.tanggal_kegiatan);
  const countdownText = getCountdownLabel(nextSchedule?.tanggal_kegiatan);
  const ageMonths = calculateAgeMonths(activeChild.tanggal_lahir, nextSchedule?.tanggal_kegiatan);

  const timeline = getGrowthTimelineForChild(growthRecords, schedules, activeChild.id_balita);
  const latestGrowth = timeline.latestMeasured;
  const sparkCoords = buildSparklineCoords(timeline.measuredAsc, 320, 58);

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

  const agendaItems = getChildAgendaItems({
    ageMonths,
    latestGrowth,
    childImmunizations,
  });

  const readyItems = checklist.filter((i) => i.checked).length;
  const totalItems = checklist.length;
  const progressPercent = totalItems > 0 ? (readyItems / totalItems) * 100 : 0;

  const donutCircumference = 239;
  const donutFilled = Math.round((timeline.attendanceRate / 100) * donutCircumference);

  const heroStatusLabel =
    nextSchedule?.status_hari_h === "Ditunda"
      ? `Ditunda${nextSchedule.perkiraan_buka_baru ? ` ke ${nextSchedule.perkiraan_buka_baru} WIB` : ""}`
      : nextSchedule?.status_hari_h === "Dibuka"
      ? "Sedang Dibuka"
      : nextSchedule?.status_hari_h === "Selesai"
      ? "Sesi Selesai"
      : countdownText === "Hari ini"
      ? "Dibuka Hari Ini"
      : `Dibuka ${countdownText}`;

  const sparkPath = sparkCoords.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x} ${pt.y}`).join(" ");
  const sparkAreaPath =
    sparkCoords.length >= 2
      ? `${sparkPath} L${sparkCoords[sparkCoords.length - 1].x} 54 L${sparkCoords[0].x} 54 Z`
      : "";

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="beranda"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <div className="hero-pill-badge">
            <Icon name="user" size={14} />
            <span>
              Halo, {shortName} &bull; RT {user?.no_rt || "-"}
            </span>
          </div>
          <h1 className="hero-title">Posyandu Berikutnya</h1>
          <div className="hero-meta-row" style={{ marginTop: "6px" }}>
            <span
              style={{
                fontSize: "13px",
                color: "rgba(255,255,255,0.92)",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="calendar" size={14} />
                {nextSchedule?.tanggal_label || "Belum ada jadwal fix"}
              </span>
              <span>&bull;</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="clock" size={14} />
                {nextSchedule?.waktu_mulai ? `${nextSchedule.waktu_mulai} WIB` : "-"}
              </span>
              <span>&bull;</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="pin" size={14} />
                {nextSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
              </span>
            </span>
          </div>
          <div className="hero-cta-row">
            <span className="hero-meta-chip is-light">
              <span className="hero-pill-dot is-green" />
              {heroStatusLabel}
            </span>
            <button
              type="button"
              className="btn-hero-yellow"
              onClick={() => onNavigate("kunjungan")}
            >
              Lihat persiapan kunjungan
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-glass-stack">
            <div className="hero-glass-card">
              <div className="hero-glass-row">
                <div className="hero-glass-icon">
                  <Icon name="smile" size={17} />
                </div>
                <div>
                  <span className="hero-glass-label">BALITA TERDAFTAR</span>
                  <strong className="hero-glass-val">{childOptions.length} Anak</strong>
                </div>
              </div>
            </div>
            {childOptions.length > 1 && (
              <div className="hero-glass-card">
                <div className="hero-glass-row">
                  <div className="hero-glass-icon is-pink">
                    <Icon name="smile" size={17} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="hero-glass-label">PILIH BALITA</span>
                    <select
                      aria-label="Pilih anak"
                      className="hero-glass-inline-select"
                      value={activeChild.id_balita}
                      onChange={(e) => onSelectChild?.(Number(e.target.value))}
                    >
                      {childOptions.map((c) => (
                        <option key={c.id_balita} value={c.id_balita}>
                          {c.nama_balita}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="hero-illustration" aria-hidden="true">
            <svg width="118" height="118" viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="56" fill="rgba(255,255,255,0.12)" />
              <path d="M32 96C34 76 46 66 60 66C74 66 86 76 88 96" fill="#4B123F" />
              <circle cx="60" cy="46" r="18" fill="#FDE68A" />
              <path
                d="M42 44C42 32 50 25 60 25C70 25 78 32 78 44C72 38 66 36 60 36C54 36 48 38 42 44Z"
                fill="#3B0D32"
              />
              <circle cx="54" cy="46" r="2" fill="#3B0D32" />
              <circle cx="66" cy="46" r="2" fill="#3B0D32" />
              <path
                d="M56 52C58 54 62 54 64 52"
                stroke="#9D174D"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="78" cy="76" r="12" fill="#FEF3C7" />
              <path d="M68 96C69 86 74 82 80 82C86 82 91 86 92 96" fill="#FACC15" />
              <circle cx="75" cy="75" r="1.5" fill="#3B0D32" />
              <circle cx="81" cy="75" r="1.5" fill="#3B0D32" />
            </svg>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container">
        <section className="grid-main">
          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="calendar" size={16} />
                </span>
                <h2>Jadwal posyandu berikutnya</h2>
              </div>
              <button type="button" className="card-link" onClick={() => onNavigate("jadwal")}>
                Lihat kalender lengkap &rarr;
              </button>
            </div>

            <div className="schedule-soft-box">
              <div className="date-badge">
                <span className="date-month">{scheduleBadge.monthShort}</span>
                <span className="date-day">{scheduleBadge.day}</span>
                <span className="date-weekday">{scheduleBadge.weekday}</span>
              </div>

              <div>
                <div className="schedule-info-title">
                  <h3>{nextSchedule?.tanggal_label || scheduleBadge.fullDate}</h3>
                  <span className="soft-pill is-plum">{countdownText}</span>
                </div>
                <p
                  className="schedule-meta"
                  style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Icon name="clock" size={13} />
                    {nextSchedule
                      ? `${nextSchedule.waktu_mulai} - ${nextSchedule.waktu_selesai} WIB`
                      : "-"}
                  </span>
                  <span>|</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <Icon name="pin" size={13} />
                    {nextSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
                  </span>
                </p>
              </div>
            </div>

            <div className="session-box">
              <span className="session-label">REKOMENDASI SESI KEDATANGAN</span>
              <div className="session-bullet-list">
                {sharedSessions.length > 0 ? (
                  sharedSessions.map((s) => (
                    <p key={s.id_sesi} className="session-bullet-item">
                      <span>
                        <strong>
                          {s.jam_mulai} - {s.jam_selesai}:
                        </strong>{" "}
                        {s.nama_sesi}
                        {s.deskripsi ? ` (${s.deskripsi})` : ""}
                      </span>
                    </p>
                  ))
                ) : (
                  <p className="session-bullet-item">
                    <span>Belum ada rekomendasi sesi yang ditambahkan kader.</span>
                  </p>
                )}
              </div>
            </div>

            <div className="schedule-actions">
              <button
                type="button"
                className="btn-primary btn-with-icon"
                onClick={() => {
                  const sessionLines = sharedSessions
                    .map((s) => `• ${s.jam_mulai}-${s.jam_selesai} WIB: ${s.nama_sesi}`)
                    .join("\n");
                  const url = buildGoogleCalendarUrl({
                    title: nextSchedule?.nama_kegiatan || "Posyandu Rutin RW 03",
                    dateIso: nextSchedule?.tanggal_kegiatan,
                    startTime: nextSchedule?.waktu_mulai,
                    endTime: nextSchedule?.waktu_selesai,
                    location: nextSchedule?.nama_lokasi || "Balai Pertemuan RW 03",
                    details: `Jadwal Posyandu Hub RW 03 untuk ${childFullName}.\nJangan lupa membawa Buku KIA / KMS fisik.${
                      sessionLines ? `\n\nRekomendasi Sesi:\n${sessionLines}` : ""
                    }`,
                  });
                  window.open(url, "_blank", "noopener,noreferrer");
                  setCalSaved(true);
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span>
                  {calSaved
                    ? "Tersimpan di Kalender & Alarm"
                    : "Simpan ke Google Calendar / Alarm HP"}
                </span>
              </button>
              <button
                type="button"
                className="btn-outline btn-with-icon"
                onClick={() =>
                  window.open(nextSchedule?.tautan_maps || "https://maps.google.com", "_blank")
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                <span>Lihat di Maps</span>
              </button>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="smile" size={16} />
                </span>
                <h2>Anak Saya</h2>
              </div>
            </div>

            <div className="child-profile-box">
              <div className="child-avatar">{activeChild.nama_balita.charAt(0)}</div>
              <div>
                <div className="child-name">{childFullName}</div>
                <p className="child-meta">
                  {ageMonths} Bulan &bull;{" "}
                  {activeChild.jenis_kelamin === "P" ? "Perempuan" : "Laki-laki"}
                </p>
              </div>
            </div>

            <div className="mini-stat-2col">
              <div className="mini-stat-tile">
                <span>BERAT BADAN TERAKHIR</span>
                <strong>{latestGrowth?.berat_badan_kg || "-"}</strong>{" "}
                {latestGrowth?.berat_badan_kg && <small>kg</small>}
                <div className="mini-stat-delta">
                  {latestGrowth?.status_gizi
                    ? `Status: ${latestGrowth.status_gizi}`
                    : "Belum dicatat"}
                </div>
              </div>
              <div className="mini-stat-tile">
                <span>{ageMonths < 24 ? "PANJANG BADAN (PB)" : "TINGGI BADAN (TB)"}</span>
                <strong>{latestGrowth?.tinggi_badan_cm || "-"}</strong>{" "}
                {latestGrowth?.tinggi_badan_cm && <small>cm</small>}
                <div className="mini-stat-delta">
                  {latestGrowth?.tinggi_badan_cm ? "Tercatat posyandu" : "Belum dicatat"}
                </div>
              </div>
            </div>

            <div className="sparkline-card">
              <div className="sparkline-head">
                <span>
                  Tren Pertumbuhan ({timeline.measuredAsc.length} Pengukuran Tercatat)
                </span>
              </div>
              {sparkCoords.length > 0 ? (
                <svg
                  viewBox="0 0 320 58"
                  width="100%"
                  height="58"
                  aria-label="Grafik tren pertumbuhan anak"
                >
                  {sparkAreaPath && <path d={sparkAreaPath} fill="rgba(16, 185, 129, 0.22)" />}
                  <path
                    d={sparkPath}
                    fill="none"
                    stroke="#7d1d66"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {sparkCoords.map((pt, idx) => {
                    const isLast = idx === sparkCoords.length - 1;
                    return (
                      <circle
                        key={`${pt.x}-${idx}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={isLast ? 5 : 3.5}
                        fill={isLast ? "#facc15" : "#7d1d66"}
                        stroke={isLast ? "#7d1d66" : "#ffffff"}
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>
              ) : (
                <p style={{ fontSize: "12px", color: "#64748b", padding: "12px 0" }}>
                  Belum ada catatan penimbangan dari kader untuk {childFullName}.
                </p>
              )}
            </div>

            <button
              type="button"
              className="card-footer-link"
              style={{ width: "100%" }}
              onClick={() => onNavigate("data-balita")}
            >
              <span>Lihat Grafik Lengkap &amp; KMS Digital</span>
              <span>&rarr;</span>
            </button>
          </article>
        </section>

        <section className="grid-bottom-3">
          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="clipboard" size={16} />
                </span>
                <h2>Perlengkapan Bawaan</h2>
              </div>
              <span className="soft-pill is-plum">
                {readyItems} / {totalItems} Siap
              </span>
            </div>

            <p className="card-subtext" style={{ marginBottom: "10px" }}>
              Centang perlengkapan sebelum berangkat ke posyandu:
            </p>
            <div className="progress-track" style={{ marginBottom: "12px" }}>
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
                    <span className="checklist-label">{item.label}</span>
                  </div>
                  <span className={`soft-pill ${item.checked ? "is-plum" : item.tagTone || "is-plum"}`}>
                    {item.checked ? <Icon name="check" size={12} strokeWidth={2.5} /> : item.badge}
                  </span>
                </label>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="chart-bar" size={16} />
                </span>
                <h2>Kehadiran {new Date().getFullYear()}</h2>
              </div>
            </div>

            <p className="card-subtext" style={{ marginBottom: "8px" }}>
              Konsistensi penimbangan {childFullName} dari catatan kader:
            </p>

            <div className="donut-row" style={{ marginBottom: 0 }}>
              <div className="donut-svg-wrap">
                <svg viewBox="0 0 100 100" width="184" height="184">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="11" />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#7d1d66"
                    strokeWidth="11"
                    strokeDasharray={`${donutFilled} ${donutCircumference}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="donut-center">
                  <strong>{timeline.attendanceRate}%</strong>
                </div>
              </div>

              <div className="donut-legend">
                <div className="donut-legend-item">
                  <span className="dot-swatch" style={{ backgroundColor: "#7d1d66" }} />
                  <span>
                    <strong>{timeline.attendedCount}</strong> Sesi Hadir
                  </span>
                </div>
                <div className="donut-legend-item">
                  <span className="dot-swatch" style={{ backgroundColor: "#cbd5e1" }} />
                  <span>
                    <strong>{timeline.absentCount}</strong> Absen / Izin
                  </span>
                </div>
                <div className="donut-legend-item">
                  <span className="dot-swatch" style={{ backgroundColor: "#e2b8d5" }} />
                  <span>
                    <strong>{timeline.remainingSchedules}</strong> Sesi Tersisa
                  </span>
                </div>
              </div>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="clipboard-check" size={16} />
                </span>
                <h2>Agenda Bulan Ini</h2>
              </div>
              <span className="soft-pill is-blue">Usia {ageMonths} Bulan</span>
            </div>

            <p className="card-subtext" style={{ marginBottom: "12px" }}>
              Fokus intervensi medis &amp; gizi pada sesi kali ini:
            </p>

            <div className="agenda-cards">
              {agendaItems.map((item) => (
                <div key={item.title} className={`agenda-item-card ${item.tone}`}>
                  <div className={`agenda-item-icon ${item.tone}`}>
                    <Icon name={item.icon} size={16} />
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
