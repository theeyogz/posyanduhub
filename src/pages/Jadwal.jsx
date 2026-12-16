import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  APP_TODAY_ISO,
  buildGoogleCalendarUrl,
  getChildOptionsForUser,
  getCountdownLabel,
  getDateBadgeParts,
  getGrowthTimelineForChild,
  getNextConfirmedSchedule,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const MONTH_LONG_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function buildMonthDescriptor(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();
  const prevDays = Array.from(
    { length: startOffset },
    (_, i) => prevMonthDays - startOffset + 1 + i
  );
  const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const [todayY, todayM, todayD] = APP_TODAY_ISO.split("-").map(Number);
  const today = year === todayY && monthIndex + 1 === todayM ? todayD : null;

  return {
    key,
    year,
    monthIndex,
    label: `${MONTH_LONG_ID[monthIndex]} ${year}`,
    startOffset,
    daysInMonth,
    prevDays,
    today,
  };
}

function buildMonthsList(schedules = []) {
  const [todayY, todayM] = APP_TODAY_ISO.split("-").map(Number);
  const monthKeys = new Set();

  // Selalu sertakan rentang dinamis sekitar bulan hari ini (1 bulan lalu s.d. 2 bulan ke depan)
  for (let offset = -1; offset <= 2; offset += 1) {
    const d = new Date(todayY, todayM - 1 + offset, 1);
    monthKeys.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  for (const s of schedules) {
    if (s.tanggal_kegiatan && /^\d{4}-\d{2}/.test(s.tanggal_kegiatan)) {
      monthKeys.add(s.tanggal_kegiatan.slice(0, 7));
    }
  }
  return [...monthKeys]
    .sort()
    .map((k) => {
      const [y, m] = k.split("-").map(Number);
      return buildMonthDescriptor(y, m - 1);
    });
}

function formatScheduleDetail(sch) {
  const isConfirmed = sch.status_penetapan === "Dikonfirmasi";
  const countdown = getCountdownLabel(sch.tanggal_kegiatan);
  const badge = getDateBadgeParts(sch.tanggal_kegiatan);

  let status = isConfirmed ? sch.status_hari_h || "Belum dibuka" : "Prediksi Bulanan";
  let statusNote = "Menunggu konfirmasi fix kader";

  if (isConfirmed) {
    if (sch.status_hari_h === "Dibuka") {
      status = "Sedang Dibuka";
      statusNote = "Pelayanan penimbangan & imunisasi sedang berlangsung";
    } else if (sch.status_hari_h === "Ditunda") {
      status = sch.perkiraan_buka_baru
        ? `Ditunda (${sch.perkiraan_buka_baru} WIB)`
        : "Ditunda Sementara";
      statusNote = sch.keterangan_status || "Menunggu pembaruan jam buka dari kader";
    } else if (sch.status_hari_h === "Selesai") {
      status = "Selesai";
      statusNote = "Kegiatan posyandu sesi ini telah berakhir";
    } else {
      status = "Belum Dibuka";
      statusNote = `Dibuka ${badge.weekday} tepat pukul ${sch.waktu_mulai} WIB`;
    }
  }

  return {
    id_jadwal: sch.id_jadwal,
    title: sch.nama_kegiatan || "Posyandu Rutin RW 03",
    dateIso: sch.tanggal_kegiatan,
    startTime: sch.waktu_mulai || "08:00",
    endTime: sch.waktu_selesai || "11:00",
    type: isConfirmed ? "confirmed" : "template",
    fullDate: sch.tanggal_label || badge.fullDate,
    countdown,
    time: `${sch.waktu_mulai} - ${sch.waktu_selesai} WIB`,
    timeNote:
      sch.sesi?.length > 0
        ? `${sch.sesi.length} rekomendasi sesi kedatangan tersedia`
        : isConfirmed
        ? sch.nama_kegiatan
        : "Perkiraan jadwal bulanan",
    location: sch.nama_lokasi || "Balai Pertemuan RW 03",
    address: sch.alamat_lokasi || "Lingkungan RW 03",
    mapsUrl: sch.tautan_maps || "https://maps.google.com",
    status,
    statusNote,
  };
}

export default function Jadwal({
  user,
  schedules = [],
  toddlers = [],
  growthRecords = [],
  selectedChildId,
  notifications = [],
  onNavigate,
  onLogout,
}) {
  const monthsData = buildMonthsList(schedules);
  const nextSchedule = getNextConfirmedSchedule(schedules);
  const defaultDateKey = nextSchedule?.tanggal_kegiatan || APP_TODAY_ISO;

  const [selectedKey, setSelectedKey] = useState(defaultDateKey);
  const [monthKey, setMonthKey] = useState(defaultDateKey.slice(0, 7));
  const [calSaved, setCalSaved] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const monthIdx = Math.max(
    0,
    monthsData.findIndex((m) => m.key === monthKey)
  );
  const currentMonth = monthsData[monthIdx] || monthsData[0];

  const scheduleByDate = new Map();
  for (const sch of schedules) {
    if (sch.tanggal_kegiatan) {
      scheduleByDate.set(sch.tanggal_kegiatan, formatScheduleDetail(sch));
    }
  }

  const activeDetail = scheduleByDate.get(selectedKey) || {
    type: "none",
    fullDate: `Tanggal ${Number(selectedKey.split("-")[2] || 1)} ${currentMonth.label}`,
    countdown: "Tidak ada jadwal",
    time: "-",
    timeNote: "Tidak ada sesi posyandu",
    location: nextSchedule?.nama_lokasi || "Balai Pertemuan RW 03",
    address: nextSchedule?.alamat_lokasi || "Lingkungan RW 03",
    mapsUrl: nextSchedule?.tautan_maps || "https://maps.google.com",
    status: "Tidak Ada Kegiatan",
    statusNote: "Pilih tanggal bertanda ungu atau kuning",
  };

  const upcomingList = [...schedules]
    .sort((a, b) => (a.tanggal_kegiatan || "").localeCompare(b.tanggal_kegiatan || ""))
    .map((sch) => {
      const badge = getDateBadgeParts(sch.tanggal_kegiatan);
      return {
        id: sch.tanggal_kegiatan,
        id_jadwal: sch.id_jadwal,
        monthKey: (sch.tanggal_kegiatan || "").slice(0, 7),
        day: badge.day,
        monthShort: badge.monthShort,
        title: badge.shortTitle,
        meta: `${sch.waktu_mulai} - ${sch.waktu_selesai} WIB | ${sch.nama_lokasi}`,
        countdown: getCountdownLabel(sch.tanggal_kegiatan),
        type: sch.status_penetapan === "Dikonfirmasi" ? "confirmed" : "template",
      };
    });

  const childOptions = getChildOptionsForUser(toddlers, user);
  const activeChild = resolveActiveChild(childOptions, selectedChildId);
  const timeline = getGrowthTimelineForChild(growthRecords, schedules, activeChild.id_balita);

  const historyRows = timeline.recordsDesc.map((rec) => {
    const attended = rec.status_presensi !== "Absen";
    return {
      id: rec.id_catatan,
      date: rec.tanggal_label,
      note: attended
        ? rec.tindakan_layanan && rec.tindakan_layanan !== "-"
          ? rec.tindakan_layanan
          : rec.catatan_kader || "Penimbangan rutin"
        : rec.catatan_kader || "Tidak hadir",
      status: rec.status_presensi,
      attended,
    };
  });

  const visibleHistory = showAllHistory ? historyRows : historyRows.slice(0, 4);
  const nextBadge = getDateBadgeParts(nextSchedule?.tanggal_kegiatan);
  const nextCountdown = getCountdownLabel(nextSchedule?.tanggal_kegiatan);

  const dayCells = Array.from({ length: currentMonth.daysInMonth }, (_, i) => i + 1);

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="jadwal"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <div className="hero-pill-badge">
            <span className="hero-pill-dot" />
            <span>Kalender Layanan RW 03</span>
          </div>
          <h1 className="hero-title">Jadwal Posyandu Balita</h1>
          <p className="hero-subtitle">
            Pantau tanggal penimbangan, imunisasi rutin, dan vitamin balita Anda di RW 03. Pilih
            tanggal pada kalender untuk melihat rincian kegiatan langsung dari jadwal kader.
          </p>
        </div>

        <div className="hero-right">
          <div className="hero-glass-card" style={{ minWidth: "280px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <span className="hero-glass-label">SESI TERDEKAT</span>
              <span
                className="hero-tag-yellow"
                style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
              >
                <Icon name="clock" size={12} />
                {nextSchedule?.status_hari_h === "Dibuka"
                  ? "Sedang Dibuka"
                  : nextSchedule?.status_hari_h === "Ditunda"
                  ? "Ditunda"
                  : nextCountdown}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
              <span style={{ fontSize: "34px", fontWeight: 800, lineHeight: 1 }}>
                {nextBadge.day}
              </span>
              <div>
                <strong style={{ display: "block", fontSize: "14px" }}>
                  {nextBadge.weekday}, {nextBadge.monthYear}
                </strong>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)" }}>
                  {nextSchedule
                    ? `${nextSchedule.waktu_mulai} - ${nextSchedule.waktu_selesai} WIB`
                    : "Belum ada jadwal"}
                </span>
              </div>
            </div>
            <div
              style={{
                paddingTop: "8px",
                borderTop: "1px solid rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "11.5px",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="pin" size={13} />
                {nextSchedule?.nama_lokasi || "Balai Pertemuan RW 03"}
              </span>
              <span className="hero-pill-dot is-green" />
            </div>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container">
        <div className="jadwal-layout jadwal-page-layout">
          <div className="stack-col">
            <article className="card">
              <div className="card-header">
                <div>
                  <h2>Kalender Posyandu</h2>
                  <p className="card-subtext">
                    Klik tanggal untuk melihat info status buka, lokasi &amp; sesi dari kader
                  </p>
                </div>

                <div className="cal-nav-pill">
                  <button
                    type="button"
                    className="cal-nav-btn"
                    disabled={monthIdx === 0}
                    onClick={() => {
                      const prev = monthsData[Math.max(0, monthIdx - 1)];
                      if (prev) setMonthKey(prev.key);
                    }}
                    aria-label="Bulan sebelumnya"
                  >
                    &lsaquo;
                  </button>
                  <span className="cal-month-label">{currentMonth.label}</span>
                  <button
                    type="button"
                    className="cal-nav-btn"
                    disabled={monthIdx === monthsData.length - 1}
                    onClick={() => {
                      const next = monthsData[Math.min(monthsData.length - 1, monthIdx + 1)];
                      if (next) setMonthKey(next.key);
                    }}
                    aria-label="Bulan berikutnya"
                  >
                    &rsaquo;
                  </button>
                </div>
              </div>

              <div className="cal-grid">
                {WEEKDAYS.map((day, idx) => (
                  <div
                    key={day}
                    className={`cal-weekday ${idx === 0 ? "is-sun" : ""} ${
                      idx === 6 ? "is-sat" : ""
                    }`}
                  >
                    {day}
                  </div>
                ))}

                {currentMonth.prevDays.map((pDay) => (
                  <div key={`prev-${pDay}`} className="cal-cell is-empty">
                    <span>{pDay}</span>
                  </div>
                ))}

                {dayCells.map((day) => {
                  const dateKey = `${currentMonth.key}-${String(day).padStart(2, "0")}`;
                  const schedule = scheduleByDate.get(dateKey);
                  const isActiveDay = selectedKey === dateKey;
                  const isToday = currentMonth.today === day;
                  const isConfirmed = schedule?.type === "confirmed";
                  const isTemplate = schedule?.type === "template";
                  const weekdayIdx = (currentMonth.startOffset + day - 1) % 7;

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => {
                        setSelectedKey(dateKey);
                        setCalSaved(false);
                      }}
                      className={[
                        "cal-cell",
                        weekdayIdx === 0 ? "is-sun" : "",
                        isConfirmed ? "is-confirmed" : "",
                        isTemplate ? "is-template" : "",
                        isToday ? "is-today" : "",
                        isActiveDay ? "is-active-day" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <div className="cal-cell-top">
                        <span>{day}</span>
                        {isToday && <span className="cal-today-tag">Hari ini</span>}
                        {(isConfirmed || isTemplate) && (
                          <span className="cal-check-dot">
                            <Icon name="check" size={9} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      {isToday && !isConfirmed && <span className="cal-today-dot" />}
                      {(isConfirmed || isTemplate) && (
                        <span className="cal-cell-sub">
                          {schedule.time.split(" - ")[0]} WIB
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="cal-legend">
                <div className="legend-item">
                  <span className="legend-box is-confirmed" />
                  <span>Jadwal Fix Posyandu</span>
                </div>
                <div className="legend-item">
                  <span className="legend-box is-today" />
                  <span>Hari Ini</span>
                </div>
                <div className="legend-item">
                  <span className="legend-box is-template" />
                  <span>Estimasi Tanggal Posyandu (Belum Fix)</span>
                </div>
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <h2>Detail Jadwal Terpilih</h2>
                    <span
                      className={`soft-pill ${
                        activeDetail.type === "template"
                          ? "is-yellow"
                          : activeDetail.type === "confirmed"
                          ? "is-plum"
                          : "is-slate"
                      }`}
                    >
                      {activeDetail.countdown}
                    </span>
                  </div>
                  <p className="card-subtext">{activeDetail.fullDate}</p>
                </div>
              </div>

              <div className="detail-boxes">
                <div className="detail-subbox">
                  <span className="subbox-label">
                    <Icon name="clock" size={13} />
                    Waktu Pelaksanaan
                  </span>
                  <strong className="subbox-value">{activeDetail.time}</strong>
                  <span className="subbox-hint">{activeDetail.timeNote}</span>
                </div>
                <div className="detail-subbox">
                  <span className="subbox-label">
                    <Icon name="pin" size={13} />
                    Lokasi
                  </span>
                  <strong className="subbox-value">{activeDetail.location}</strong>
                  <span className="subbox-hint">{activeDetail.address}</span>
                </div>
                <div className="detail-subbox">
                  <span className="subbox-label">
                    <Icon name="info" size={13} />
                    Status Buka
                  </span>
                  <strong className="subbox-value is-plum">{activeDetail.status}</strong>
                  <span className="subbox-hint">{activeDetail.statusNote}</span>
                </div>
              </div>

              {activeDetail.type !== "none" && (
                <div className="schedule-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      const url = buildGoogleCalendarUrl({
                        title: activeDetail.title || "Posyandu Rutin RW 03",
                        dateIso: activeDetail.dateIso || selectedKey,
                        startTime: activeDetail.startTime,
                        endTime: activeDetail.endTime,
                        location: activeDetail.address
                          ? `${activeDetail.location}, ${activeDetail.address}`
                          : activeDetail.location,
                        details: `Jadwal Posyandu Hub RW 03 (${activeDetail.status}). Jangan lupa membawa Buku KIA / KMS fisik.`,
                      });
                      window.open(url, "_blank", "noopener,noreferrer");
                      setCalSaved(true);
                    }}
                  >
                    {calSaved ? (
                      <>
                        <Icon name="check" size={15} />
                        <span>Pengingat Tersimpan</span>
                      </>
                    ) : (
                      <>
                        <Icon name="calendar" size={15} />
                        <span>Simpan ke Google Calendar / Alarm HP</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => window.open(activeDetail.mapsUrl, "_blank")}
                  >
                    <Icon name="pin" size={15} />
                    <span>Lihat di Maps</span>
                  </button>
                </div>
              )}
            </article>
          </div>

          <div className="stack-col">
            <article className="card">
              <div className="card-header-stack">
                <h2>Jadwal Mendatang</h2>
                <p>Sesi terjadwal langsung dari pengelolaan kader RW 03</p>
              </div>

              {upcomingList.length === 0 ? (
                <div className="empty-table-state">
                  <strong>Belum ada jadwal tersimpan</strong>
                  <p>Jadwal bulanan akan muncul otomatis setelah ditambahkan oleh kader.</p>
                </div>
              ) : (
                <div className="upcoming-list">
                  {upcomingList.map((item) => (
                    <button
                      key={item.id_jadwal}
                      type="button"
                      className={`upcoming-item ${item.type === "template" ? "is-template" : ""} ${
                        selectedKey === item.id ? "is-active-item" : ""
                      }`}
                      onClick={() => {
                        setMonthKey(item.monthKey);
                        setSelectedKey(item.id);
                      }}
                    >
                      <div
                        className={`mini-date-badge ${
                          item.type === "confirmed" ? "is-plum" : "is-yellow"
                        }`}
                      >
                        <span className="mini-month">{item.monthShort}</span>
                        <span className="mini-day">{item.day}</span>
                      </div>
                      <div className="upcoming-info">
                        <strong>{item.title}</strong>
                        <span>{item.meta}</span>
                      </div>
                      <span
                        className={`soft-pill ${
                          item.type === "template" ? "is-yellow" : "is-plum"
                        }`}
                      >
                        {item.countdown}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </article>

            <article className="card">
              <div className="card-header">
                <div>
                  <h2>Riwayat Jadwal</h2>
                  <p className="card-subtext">
                    Status kehadiran {activeChild.nama_balita} dari catatan kader
                  </p>
                </div>
                <span style={{ color: "#94a3b8" }}>
                  <Icon name="history" size={17} />
                </span>
              </div>

              {visibleHistory.length === 0 ? (
                <div className="empty-table-state" style={{ marginBottom: "14px" }}>
                  <strong>Belum ada riwayat kehadiran</strong>
                  <p>
                    Riwayat akan terisi otomatis setelah kader mencatat presensi{" "}
                    {activeChild.nama_balita}.
                  </p>
                </div>
              ) : (
                <div className="history-card-list">
                  {visibleHistory.map((row) => (
                    <div key={row.id} className="history-card-row">
                      <div>
                        <strong>{row.date}</strong>
                        <small style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                          <Icon name={row.attended ? "check-circle" : "x-circle"} size={13} />
                          {row.note}
                        </small>
                      </div>
                      <span className={`soft-pill ${row.attended ? "is-yellow" : "is-slate"}`}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {historyRows.length > 4 && (
                <button
                  type="button"
                  className="card-footer-link"
                  style={{ width: "100%", marginTop: 0, cursor: "pointer" }}
                  onClick={() => setShowAllHistory((prev) => !prev)}
                >
                  <span>
                    {showAllHistory
                      ? "Tampilkan Lebih Sedikit"
                      : `Lihat Selengkapnya (${historyRows.length - 4} lainnya)`}
                  </span>
                  <span aria-hidden="true">{showAllHistory ? "↑" : "→"}</span>
                </button>
              )}

              <div className="attendance-rate-box">
                <div className="attendance-rate-head">
                  <span>Tingkat Kehadiran Balita</span>
                  <span>
                    {timeline.attendanceRate}% ({timeline.attendedCount}/{timeline.recordedCount}{" "}
                    Sesi)
                  </span>
                </div>
                <div className="progress-track" style={{ marginBottom: "7px" }}>
                  <div
                    className="progress-fill"
                    style={{ width: `${timeline.attendanceRate}%` }}
                  />
                </div>
                <p style={{ fontSize: "11px", color: "#64748b" }}>
                  Pertahankan kehadiran teratur untuk memantau status gizi &amp; stunting balita
                  secara akurat.
                </p>
              </div>
            </article>
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
