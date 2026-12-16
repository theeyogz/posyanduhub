import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  buildAttendanceYearLog,
  buildKmsChartPoints,
  calculateAgeMonths,
  formatShortDateIndo,
  getChildOptionsForUser,
  getGrowthTimelineForChild,
  maskNik,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

function getStatusPillClass(statusGizi, statusPresensi) {
  if (statusPresensi === "Absen") return "is-absen";
  if (statusGizi === "Naik") return "is-naik";
  if (statusGizi === "Tidak naik") return "is-tidak-naik";
  if (statusGizi === "Baru") return "is-baru";
  return "is-absen";
}

export default function DataBalita({
  user,
  schedules = [],
  toddlers = [],
  growthRecords = [],
  immunizations = [],
  selectedChildId,
  notifications = [],
  onNavigate,
  onLogout,
}) {
  const childOptions = getChildOptionsForUser(toddlers, user);

  const [chartTab, setChartTab] = useState("bb");
  const [activePointIdx, setActivePointIdx] = useState(0);
  const [showImmunization, setShowImmunization] = useState(true);
  const [showAllVisits, setShowAllVisits] = useState(false);

  const activeChild = resolveActiveChild(childOptions, selectedChildId ?? childOptions[0].id_balita);
  const fullName = activeChild.nama_balita;
  const ageMonths = calculateAgeMonths(activeChild.tanggal_lahir);

  const timeline = getGrowthTimelineForChild(growthRecords, schedules, activeChild.id_balita);
  const latestGrowth = timeline.latestMeasured;

  const childImmunizations = immunizations
    .filter((im) => im.id_balita === activeChild.id_balita)
    .sort((a, b) => (b.tanggal_diberikan || "").localeCompare(a.tanggal_diberikan || ""))
    .map((im) => ({
      id: im.id_riwayat,
      vaksin: im.nama_imunisasi,
      tanggalIso: im.tanggal_diberikan,
      tanggal: formatShortDateIndo(im.tanggal_diberikan),
      usia: `${calculateAgeMonths(activeChild.tanggal_lahir, im.tanggal_diberikan)} Bulan`,
      catatan: im.catatan_kipi || "Dicatat oleh kader posyandu.",
    }));

  const latestImm = childImmunizations[0] || null;
  const chartPoints = buildKmsChartPoints(timeline.measuredAsc, activeChild, chartTab);
  const safePointIdx = Math.min(activePointIdx, Math.max(0, chartPoints.length - 1));
  const activePt = chartPoints[safePointIdx] || null;

  const attendanceLog = buildAttendanceYearLog(growthRecords, schedules, activeChild.id_balita, 2026);

  const visitHistory = timeline.recordsDesc.map((rec) => ({
    id: rec.id_catatan,
    date: rec.tanggal_kegiatan ? formatShortDateIndo(rec.tanggal_kegiatan) : rec.tanggal_label,
    age: `${calculateAgeMonths(activeChild.tanggal_lahir, rec.tanggal_kegiatan)} Bulan`,
    bbTb:
      rec.status_presensi !== "Absen" && rec.berat_badan_kg
        ? `${rec.berat_badan_kg} kg / ${rec.tinggi_badan_cm || "-"} cm`
        : "-",
    statusLabel:
      rec.status_presensi === "Absen" ? "Absen" : rec.status_gizi || "-",
    statusClass: getStatusPillClass(rec.status_gizi, rec.status_presensi),
    pmt: rec.tindakan_layanan || "-",
    note: rec.catatan_kader || "-",
  }));

  const visibleVisits = showAllVisits ? visitHistory : visitHistory.slice(0, 4);

  const allActionText = timeline.recordsAsc
    .map((r) => (r.tindakan_layanan || "").toLowerCase())
    .join(" ");
  const allImmText = childImmunizations.map((i) => (i.vaksin || "").toLowerCase()).join(" ");

  const hasVitA = allActionText.includes("vitamin a") || allImmText.includes("vitamin a");
  const hasObatCacing = allActionText.includes("obat cacing");
  const hasMr = allImmText.includes("campak") || allImmText.includes("mr");

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="data-balita"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
        hasOverlap
      >
        <div className="hero-balita-bar">
          <div className="hero-balita-profile">
            <div className="hero-balita-avatar">
              <Icon name="smile" size={24} />
              <span className="hero-balita-badge-dot">
                <Icon name="check" size={11} strokeWidth={3} />
              </span>
            </div>
            <div>
              <div className="hero-balita-name-row">
                <h1>{fullName}</h1>
                <span className="hero-tag-yellow">{ageMonths} Bulan</span>
                <span className="hero-tag-green">
                  &bull;{" "}
                  {latestGrowth?.status_gizi
                    ? `Status KMS: ${latestGrowth.status_gizi}`
                    : "Belum Ditimbang"}
                </span>
              </div>
              <p
                style={{
                  fontSize: "12.5px",
                  color: "rgba(255,255,255,0.86)",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <Icon name="id-card" size={14} />
                  NIK: {maskNik(activeChild.nik)}
                </span>
                <span>&bull;</span>
                <span>{activeChild.jenis_kelamin === "P" ? "Perempuan" : "Laki-laki"}</span>
                <span>&bull;</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Icon name="pin" size={14} />
                  Posyandu RW 03
                </span>
              </p>
            </div>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container is-overlap">
        <section className="kpi-overlap-grid">
          <article className="kpi-card is-green">
            <div className="kpi-top">
              <span className="kpi-label">BERAT BADAN (BB)</span>
              <span className="kpi-icon-badge is-green">
                <Icon name="scale" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number">{latestGrowth?.berat_badan_kg || "-"}</span>
              {latestGrowth?.berat_badan_kg && <span className="kpi-unit">kg</span>}
            </div>
            <div className="kpi-bottom">
              <span style={{ color: "#059669", fontWeight: 700 }}>
                {latestGrowth?.status_gizi ? `Status: ${latestGrowth.status_gizi}` : "Belum dicatat"}
              </span>
              <span className="soft-pill is-green">&bull; Pantauan KMS</span>
            </div>
          </article>

          <article className="kpi-card is-blue">
            <div className="kpi-top">
              <span className="kpi-label">TINGGI BADAN (TB)</span>
              <span className="kpi-icon-badge is-blue">
                <Icon name="ruler" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number">{latestGrowth?.tinggi_badan_cm || "-"}</span>
              {latestGrowth?.tinggi_badan_cm && <span className="kpi-unit">cm</span>}
            </div>
            <div className="kpi-bottom">
              <span style={{ color: "#2563eb", fontWeight: 700 }}>
                {latestGrowth?.tinggi_badan_cm ? "Tercatat posyandu" : "Belum dicatat"}
              </span>
              <span className="soft-pill is-blue">&bull; Antropometri</span>
            </div>
          </article>

          <article className="kpi-card is-plum">
            <div className="kpi-top">
              <span className="kpi-label">STATUS KMS (KBM)</span>
              <span className="kpi-icon-badge is-plum">
                <Icon name="shield" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number is-plum">
                {latestGrowth?.status_gizi || "Belum Ada"}
              </span>
            </div>
            <div className="kpi-bottom">
              <span>
                {latestGrowth?.target_kbm_gram
                  ? `Target KBM: +${latestGrowth.target_kbm_gram} gr`
                  : "Menunggu penimbangan"}
              </span>
              <span className="soft-pill is-plum">&bull; Standar Kemenkes</span>
            </div>
          </article>

          <article className="kpi-card is-amber">
            <div className="kpi-top">
              <span className="kpi-label">IMUNISASI TERAKHIR</span>
              <span className="kpi-icon-badge is-amber">
                <Icon name="syringe" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number is-sm">
                {latestImm ? latestImm.vaksin : "Belum tercatat"}
              </span>
            </div>
            <div className="kpi-bottom">
              <span>{latestImm ? latestImm.tanggal : "Menunggu input kader"}</span>
              <span className={`soft-pill ${latestImm ? "is-green" : "is-slate"}`}>
                {latestImm ? (
                  <>
                    <Icon name="check" size={11} strokeWidth={2.5} />
                    Tercatat
                  </>
                ) : (
                  "Kosong"
                )}
              </span>
            </div>
          </article>
        </section>

        <div className="stack-col">
          <article className="card">
            <div className="card-header" style={{ flexWrap: "wrap" }}>
              <div>
                <div className="card-header-left">
                  <span className="card-title-icon">
                    <Icon name="trending-up" size={16} />
                  </span>
                  <h2>Grafik Pertumbuhan KMS &amp; Standar WHO</h2>
                </div>
                <p className="card-subtext" style={{ marginLeft: "40px" }}>
                  Trajektori riil berdasarkan catatan penimbangan kader ({chartPoints.length} titik
                  pengukuran).
                </p>
              </div>

              <div className="chart-toggle-pills">
                <button
                  type="button"
                  className={`chart-toggle-btn ${chartTab === "bb" ? "is-active" : ""}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  onClick={() => {
                    setChartTab("bb");
                    setActivePointIdx(0);
                  }}
                >
                  <Icon name="scale" size={14} />
                  <span>Berat Badan (BB/U)</span>
                </button>
                <button
                  type="button"
                  className={`chart-toggle-btn ${chartTab === "tb" ? "is-active" : ""}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  onClick={() => {
                    setChartTab("tb");
                    setActivePointIdx(0);
                  }}
                >
                  <Icon name="ruler" size={14} />
                  <span>Tinggi Badan (TB/U)</span>
                </button>
              </div>
            </div>

            <div className="kms-legend-row">
              <span className="kms-legend-item">
                <span className="kms-swatch" style={{ backgroundColor: "#6ee7b7" }} />
                KMS Hijau (Median Ideal Kemenkes)
              </span>
              <span className="kms-legend-item">
                <span className="kms-swatch" style={{ backgroundColor: "#d1fae5" }} />
                Zona Cukup (Normal &plusmn;1 SD)
              </span>
              <span className="kms-legend-item">
                <span className="kms-swatch" style={{ backgroundColor: "#fce7f3" }} />
                Zona Waspada / Kurang
              </span>
              <span className="kms-legend-item">
                <span
                  className="kms-swatch"
                  style={{ backgroundColor: "#7d1d66", borderRadius: "999px" }}
                />
                <strong>Data Riil {activeChild.nama_balita}</strong>
              </span>
            </div>

            <div className="kms-chart-box">
              <svg viewBox="0 0 820 245" width="100%" height="auto" role="img" aria-label="Grafik KMS">
                {[40, 72, 104, 136, 168, 200].map((y, idx) => (
                  <g key={y}>
                    <line x1="45" y1={y} x2="795" y2={y} stroke="#eef2f6" strokeWidth="1" />
                    <text x="12" y={y + 4} fontSize="10" fill="#94a3b8" fontWeight="600">
                      {chartTab === "bb" ? `${14 - idx * 2} kg` : `${90 - idx * 8} cm`}
                    </text>
                  </g>
                ))}

                <path
                  d="M55 198 C220 175, 480 155, 785 135 L785 170 C480 185, 220 198, 55 212 Z"
                  fill="rgba(244, 114, 182, 0.14)"
                />
                <path
                  d="M55 168 C220 112, 480 68, 785 30 L785 110 C480 132, 220 158, 55 196 Z"
                  fill="rgba(16, 185, 129, 0.14)"
                />
                <path
                  d="M55 174 C220 124, 480 86, 785 52 L785 88 C480 114, 220 144, 55 190 Z"
                  fill="rgba(16, 185, 129, 0.24)"
                />
                <path
                  d="M55 182 C220 134, 480 100, 785 70"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />

                {chartPoints.length >= 2 && (
                  <polyline
                    fill="none"
                    stroke="#7d1d66"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                  />
                )}

                {[
                  ["0 bln", 55],
                  ["2 bln", 118],
                  ["4 bln", 181],
                  ["6 bln", 244],
                  ["8 bln", 307],
                  ["10 bln", 370],
                  ["12 bln", 433],
                  ["14 bln", 496],
                  ["16 bln", 559],
                  ["18 bln", 622],
                  ["20 bln", 685],
                  ["22 bln", 748],
                ].map(([label, x]) => (
                  <text
                    key={label}
                    x={x}
                    y="230"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight={activePt && label === activePt.age ? "800" : "600"}
                    fill={activePt && label === activePt.age ? "#7d1d66" : "#64748b"}
                  >
                    {label}
                  </text>
                ))}

                {chartPoints.map((pt, idx) => {
                  const isActive = idx === safePointIdx;
                  return (
                    <g
                      key={`${pt.age}-${idx}`}
                      style={{ cursor: "pointer" }}
                      onClick={() => setActivePointIdx(idx)}
                      onMouseEnter={() => setActivePointIdx(idx)}
                    >
                      {isActive && (
                        <circle cx={pt.x} cy={pt.y} r="12" fill="rgba(250, 204, 21, 0.35)" />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 6 : 4.2}
                        fill="#7d1d66"
                        stroke="#ffffff"
                        strokeWidth="2.2"
                      />
                    </g>
                  );
                })}

                {activePt ? (
                  <g
                    transform={`translate(${Math.min(640, Math.max(40, activePt.x - 68))}, ${Math.max(8, activePt.y - 54)})`}
                  >
                    <rect width="144" height="42" rx="10" fill="#4b123f" />
                    <text x="72" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fde047">
                      Usia {activePt.age.replace("bln", "Bln")} &bull; {activePt.dateLabel}
                    </text>
                    <text x="72" y="32" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
                      {activePt.val} ({activePt.delta})
                    </text>
                  </g>
                ) : (
                  <g transform="translate(275, 96)">
                    <rect width="270" height="44" rx="12" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="135" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#64748b">
                      Belum ada data penimbangan dari kader
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </article>

          <article className="card">
            <div className="inline-title-row">
              <h2>Log kehadiran 12 bulan</h2>
              <span>Tahun 2026</span>
            </div>

            <div className="month-log-grid">
              {attendanceLog.map((m) => (
                <div key={m.month} className={`month-tile is-${m.status}`}>
                  <span className="month-name">{m.month}</span>
                  <span className="month-symbol">
                    {m.icon ? <Icon name={m.icon} size={14} strokeWidth={2.6} /> : m.symbol}
                  </span>
                  <span className="month-status-text">{m.text}</span>
                </div>
              ))}
            </div>

            <div className="log-legend">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Icon name="check" size={13} />
                Hadir tepat waktu
              </span>
              <span style={{ color: "#d97706" }}>! Hadir susulan</span>
              <span>- Absen / terlewat</span>
              <span>- - - Garis putus-putus: belum berjalan</span>
            </div>
          </article>

          <section className="jadwal-layout balita-history-layout">
            <article className="card">
              <div className="card-header">
                <div className="card-header-left">
                  <span className="card-title-icon">
                    <Icon name="clipboard" size={16} />
                  </span>
                  <h2>Riwayat Kunjungan &amp; Pengukuran Posyandu</h2>
                </div>
                <span className="card-subtext">{visitHistory.length} Pencatatan</span>
              </div>

              {visitHistory.length === 0 ? (
                <div className="empty-table-state">
                  <strong>Belum ada riwayat penimbangan</strong>
                  <p>
                    Hasil pengukuran BB/TB dan catatan kader untuk {fullName} akan langsung muncul
                    di tabel ini.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>TANGGAL / USIA</th>
                        <th style={{ whiteSpace: "nowrap" }}>BB / TB</th>
                        <th style={{ width: "1%", whiteSpace: "nowrap", padding: "11px 8px" }}>
                          STATUS KMS
                        </th>
                        <th>PMT &amp; SUPLEMEN</th>
                        <th>CATATAN KADER / BIDAN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleVisits.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div className="fw-bold">{row.date}</div>
                            <div className="card-subtext" style={{ fontSize: "11.5px", marginTop: 0 }}>
                              {row.age}
                            </div>
                          </td>
                          <td className="fw-bold" style={{ whiteSpace: "nowrap" }}>
                            {row.bbTb}
                          </td>
                          <td style={{ width: "1%", whiteSpace: "nowrap", padding: "13px 8px" }}>
                            <span className={`status-pill ${row.statusClass}`}>
                              &bull; {row.statusLabel}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{row.pmt}</div>
                          </td>
                          <td style={{ color: "#475569", fontSize: "12px" }}>{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div
                className="card-footer-link"
                style={{ paddingTop: "12px", borderTop: "1px solid var(--border-soft)" }}
              >
                <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 500 }}>
                  Menampilkan {visibleVisits.length} dari {visitHistory.length} total pencatatan
                </span>
                {visitHistory.length > 4 ? (
                  <button
                    type="button"
                    className="card-link"
                    onClick={() => setShowAllVisits((prev) => !prev)}
                  >
                    {showAllVisits ? "Tampilkan 4 Terakhir" : "Lihat Semua Pencatatan →"}
                  </button>
                ) : (
                  <button type="button" className="card-link" onClick={() => onNavigate("jadwal")}>
                    Lihat Jadwal Posyandu &rarr;
                  </button>
                )}
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <div className="card-header-left">
                  <span className="card-title-icon">
                    <Icon name="pill" size={16} />
                  </span>
                  <h2>Suplemen &amp; Imunisasi Lanjutan</h2>
                </div>
              </div>

              <div className="stack-col" style={{ gap: "11px" }}>
                <div className="suplemen-card-item">
                  <span
                    className="card-title-icon"
                    style={{ backgroundColor: "#fee2e2", color: "#b91c1c" }}
                  >
                    <Icon name="pill" size={15} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "3px",
                      }}
                    >
                      <strong style={{ fontSize: "13.5px" }}>
                        {ageMonths >= 12 ? "Vitamin A Merah" : "Vitamin A Biru"}
                      </strong>
                      <span className={`soft-pill ${hasVitA ? "is-green" : "is-plum"}`}>
                        {hasVitA ? (
                          <>
                            <Icon name="check" size={11} strokeWidth={2.5} />
                            Selesai
                          </>
                        ) : (
                          "Belum Tercatat"
                        )}
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      {hasVitA
                        ? "Pemberian Vitamin A telah tercatat oleh kader posyandu."
                        : "Akan otomatis berubah menjadi Selesai setelah kader mencatat Vitamin A."}
                    </p>
                  </div>
                </div>

                <div className="suplemen-card-item">
                  <span
                    className="card-title-icon"
                    style={{ backgroundColor: "#dcfce7", color: "#15803d" }}
                  >
                    <Icon name="droplet" size={15} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "3px",
                      }}
                    >
                      <strong style={{ fontSize: "13.5px" }}>Obat Cacing Rutin</strong>
                      <span className={`soft-pill ${hasObatCacing ? "is-green" : "is-plum"}`}>
                        {hasObatCacing ? (
                          <>
                            <Icon name="check" size={11} strokeWidth={2.5} />
                            Selesai
                          </>
                        ) : (
                          "Belum Tercatat"
                        )}
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      {hasObatCacing
                        ? "Pemberian obat cacing telah tercatat oleh kader posyandu."
                        : "Akan terupdate otomatis bila kader menambahkan tindakan Obat Cacing."}
                    </p>
                  </div>
                </div>

                <div className={`suplemen-card-item ${!hasMr ? "is-upcoming" : ""}`}>
                  <span
                    className="card-title-icon"
                    style={{ backgroundColor: "var(--plum-primary)", color: "#ffffff" }}
                  >
                    <Icon name="syringe" size={15} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "3px",
                      }}
                    >
                      <strong style={{ fontSize: "13.5px" }}>Vaksin Campak-Rubella (MR)</strong>
                      <span className={`soft-pill ${hasMr ? "is-green" : "is-plum"}`}>
                        {hasMr ? (
                          <>
                            <Icon name="check" size={11} strokeWidth={2.5} />
                            Selesai
                          </>
                        ) : (
                          "Mendatang"
                        )}
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      {hasMr
                        ? "Imunisasi Campak-Rubella (MR) telah tercatat dalam riwayat imunisasi."
                        : "Menunggu pencatatan imunisasi MR dari kader pada sesi posyandu."}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </section>

          <article className="card">
            <div className="card-header" style={{ marginBottom: showImmunization ? "16px" : 0 }}>
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="syringe" size={16} />
                </span>
                <div>
                  <h2>Riwayat imunisasi</h2>
                  <p className="card-subtext">
                    Catatan vaksin resmi yang telah diinput kader untuk {fullName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary btn-sm btn-pill"
                onClick={() => setShowImmunization((prev) => !prev)}
              >
                {showImmunization ? "Tutup riwayat" : "Lihat riwayat"}
              </button>
            </div>

            {showImmunization &&
              (childImmunizations.length === 0 ? (
                <div className="empty-table-state">
                  <strong>Belum ada riwayat imunisasi tercatat</strong>
                  <p>
                    Catatan vaksin yang diinput kader di halaman Catat Layanan akan langsung muncul
                    di sini.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>JENIS VAKSIN</th>
                        <th>TANGGAL PEMBERIAN</th>
                        <th>USIA SAAT PEMBERIAN</th>
                        <th>CATATAN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {childImmunizations.map((imm) => (
                        <tr key={imm.id}>
                          <td className="fw-bold">{imm.vaksin}</td>
                          <td>{imm.tanggal}</td>
                          <td>{imm.usia}</td>
                          <td style={{ color: "#475569" }}>{imm.catatan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
          </article>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
