import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import "./Dashboard.css";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const MONTHS_DATA = [
  { key: "2026-09", label: "September 2026", startOffset: 2, daysInMonth: 30, prevDays: [30, 31], today: null },
  { key: "2026-10", label: "Oktober 2026", startOffset: 4, daysInMonth: 31, prevDays: [27, 28, 29, 30], today: 13 },
  { key: "2026-11", label: "November 2026", startOffset: 0, daysInMonth: 30, prevDays: [], today: null },
  { key: "2026-12", label: "Desember 2026", startOffset: 2, daysInMonth: 31, prevDays: [29, 30], today: null },
];

const SCHEDULE_DETAILS = {
  "2026-09-29": {
    type: "confirmed",
    fullDate: "Selasa, 29 September 2026",
    countdown: "Sudah lewat",
    time: "08.00 - 11.00 WIB",
    timeNote: "Selesai dilaksanakan",
    location: "Balai Pertemuan RW 03",
    address: "Jl. Dahlia No. 12, Cempaka Putih",
    status: "Selesai (Absen)",
    statusNote: "Sesi telah berakhir",
  },
  "2026-10-15": {
    type: "confirmed",
    fullDate: "Kamis, 15 Oktober 2026",
    countdown: "2 hari lagi",
    time: "08.00 - 11.00 WIB",
    timeNote: "Sesi pagi balita usia 0-24 bulan",
    location: "Balai Pertemuan RW 03",
    address: "Jl. Dahlia No. 12, Cempaka Putih",
    status: "Belum Dibuka",
    statusNote: "Dibuka Kamis tepat pukul 08:00",
  },
  "2026-11-29": {
    type: "template",
    fullDate: "Minggu, 29 November 2026",
    countdown: "45 hari lagi",
    time: "08.00 - 11.00 WIB",
    timeNote: "Perkiraan jadwal bulanan",
    location: "Balai Pertemuan RW 03",
    address: "Jl. Dahlia No. 12, Cempaka Putih",
    status: "Prediksi Bulanan",
    statusNote: "Menunggu konfirmasi fix kader",
  },
  "2026-12-29": {
    type: "template",
    fullDate: "Selasa, 29 Desember 2026",
    countdown: "77 hari lagi",
    time: "08.00 - 11.00 WIB",
    timeNote: "Perkiraan jadwal bulanan",
    location: "Balai Pertemuan RW 03",
    address: "Jl. Dahlia No. 12, Cempaka Putih",
    status: "Prediksi Bulanan",
    statusNote: "Menunggu konfirmasi fix kader",
  },
};

const UPCOMING_LIST = [
  {
    id: "2026-10-15",
    monthIdx: 1,
    day: 15,
    monthShort: "OKT",
    title: "Kamis, 15 Okt",
    meta: "08.00 - 11.00 WIB | Balai RW 03",
    countdown: "2 hari lagi",
    type: "confirmed",
  },
  {
    id: "2026-11-29",
    monthIdx: 2,
    day: 29,
    monthShort: "NOV",
    title: "Minggu, 29 Nov",
    meta: "08.00 - 11.00 WIB | Balai RW 03",
    countdown: "45 hari lagi",
    type: "template",
  },
];

const HISTORY_LIST = [
  { date: "Selasa, 29 Sep 2026", note: "Tidak Hadir (Sakit / Izin)", status: "Absen", attended: false },
  { date: "Kamis, 20 Agu 2026", note: "Penimbangan & Campak", status: "Hadir", attended: true },
  { date: "Sabtu, 18 Jul 2026", note: "Vitamin A & Polio", status: "Hadir", attended: true },
  { date: "Kamis, 18 Jun 2026", note: "Penimbangan & DPT-HB-Hib", status: "Hadir", attended: true },
  { date: "Selasa, 19 Mei 2026", note: "Penimbangan & Konseling MPASI", status: "Hadir", attended: true },
  { date: "Kamis, 16 Apr 2026", note: "Penimbangan & Vitamin A", status: "Hadir", attended: true },
];

export default function Jadwal({ user, onNavigate, onLogout }) {
  const [monthIdx, setMonthIdx] = useState(1);
  const [selectedKey, setSelectedKey] = useState("2026-10-15");
  const [calSaved, setCalSaved] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const visibleHistory = showAllHistory ? HISTORY_LIST : HISTORY_LIST.slice(0, 4);

  const currentMonth = MONTHS_DATA[monthIdx];
  const activeDetail = SCHEDULE_DETAILS[selectedKey] || {
    type: "none",
    fullDate: `Tanggal ${Number(selectedKey.split("-")[2])} ${currentMonth.label}`,
    countdown: "Tidak ada jadwal",
    time: "-",
    timeNote: "Tidak ada sesi posyandu",
    location: "Balai Pertemuan RW 03",
    address: "Jl. Dahlia No. 12, Cempaka Putih",
    status: "Tidak Ada Kegiatan",
    statusNote: "Pilih tanggal bertanda ungu atau kuning",
  };

  const dayCells = Array.from({ length: currentMonth.daysInMonth }, (_, i) => i + 1);

  return (
    <div className="app-shell">
      <HeroHeader activePage="jadwal" user={user} onNavigate={onNavigate} onLogout={onLogout}>
        <div className="hero-left">
          <div className="hero-pill-badge">
            <span className="hero-pill-dot" />
            <span>Kalender Layanan RW 03</span>
          </div>
          <h1 className="hero-title">Jadwal Posyandu Balita</h1>
          <p className="hero-subtitle">
            Pantau tanggal penimbangan, imunisasi rutin, dan vitamin balita Anda di RW 03 Cempaka
            Putih. Pilih tanggal pada kalender untuk melihat rincian kegiatan.
          </p>
        </div>

        <div className="hero-right">
          <div className="hero-glass-card" style={{ minWidth: "280px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <span className="hero-glass-label">SESI TERDEKAT</span>
              <span className="hero-tag-yellow" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="clock" size={12} />
                2 hari lagi
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "10px" }}>
              <span style={{ fontSize: "34px", fontWeight: 800, lineHeight: 1 }}>15</span>
              <div>
                <strong style={{ display: "block", fontSize: "14px" }}>Kamis, Oktober 2026</strong>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)" }}>08.00 - 11.00 WIB</span>
              </div>
            </div>
            <div style={{ paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "11.5px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="pin" size={13} />
                Balai Pertemuan RW 03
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
                    Klik tanggal untuk melihat info petugas, agenda imunisasi &amp; antrean
                  </p>
                </div>

                <div className="cal-nav-pill">
                  <button
                    type="button"
                    className="cal-nav-btn"
                    disabled={monthIdx === 0}
                    onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                    aria-label="Bulan sebelumnya"
                  >
                    &lsaquo;
                  </button>
                  <span className="cal-month-label">{currentMonth.label}</span>
                  <button
                    type="button"
                    className="cal-nav-btn"
                    disabled={monthIdx === MONTHS_DATA.length - 1}
                    onClick={() => setMonthIdx((i) => Math.min(MONTHS_DATA.length - 1, i + 1))}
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
                    className={`cal-weekday ${idx === 0 ? "is-sun" : ""} ${idx === 6 ? "is-sat" : ""}`}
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
                  const schedule = SCHEDULE_DETAILS[dateKey];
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
                        <span className="cal-cell-sub">08.00 WIB</span>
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
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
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
                    onClick={() => setCalSaved(true)}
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
                    onClick={() => window.open("https://maps.google.com", "_blank")}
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
                <p>Sesi terjadwal berikutnya di posyandu</p>
              </div>

              <div className="upcoming-list">
                {UPCOMING_LIST.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`upcoming-item ${item.type === "template" ? "is-template" : ""} ${
                      selectedKey === item.id ? "is-active-item" : ""
                    }`}
                    onClick={() => {
                      setMonthIdx(item.monthIdx);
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
            </article>

            <article className="card">
              <div className="card-header">
                <div>
                  <h2>Riwayat Jadwal</h2>
                  <p className="card-subtext">Kunjungan yang sudah lewat &amp; status</p>
                </div>
                <span style={{ color: "#94a3b8" }}>
                  <Icon name="history" size={17} />
                </span>
              </div>

              <div className="attendance-rate-box">
                <div className="attendance-rate-head">
                  <span>Tingkat Kehadiran Balita</span>
                  <span>85% (5/6 Sesi)</span>
                </div>
                <div className="progress-track" style={{ marginBottom: "7px" }}>
                  <div className="progress-fill" style={{ width: "85%" }} />
                </div>
                <p style={{ fontSize: "11px", color: "#64748b" }}>
                  Pertahankan kehadiran teratur untuk memantau status gizi &amp; stunting balita
                  secara akurat.
                </p>
              </div>

              <div className="history-card-list">
                {visibleHistory.map((row) => (
                  <div key={row.date} className="history-card-row">
                    <div>
                      <strong>{row.date}</strong>
                      <small style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        <Icon
                          name={row.attended ? "check-circle" : "x-circle"}
                          size={13}
                        />
                        {row.note}
                      </small>
                    </div>
                    <span className={`soft-pill ${row.attended ? "is-yellow" : "is-slate"}`}>
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              {HISTORY_LIST.length > 4 && (
                <button
                  type="button"
                  className="card-footer-link"
                  style={{ width: "100%", marginTop: 0, cursor: "pointer" }}
                  onClick={() => setShowAllHistory((prev) => !prev)}
                >
                  <span>
                    {showAllHistory
                      ? "Tampilkan Lebih Sedikit"
                      : `Lihat Selengkapnya (${HISTORY_LIST.length - 4} lainnya)`}
                  </span>
                  <span aria-hidden="true">{showAllHistory ? "↑" : "→"}</span>
                </button>
              )}
            </article>
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
