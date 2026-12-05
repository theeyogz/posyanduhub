import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  calculateAgeMonths,
  getChildOptionsForUser,
  getLatestGrowthForChild,
  maskNik,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

const ATTENDANCE_LOG = [
  { month: "Jan", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Feb", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Mar", status: "susulan", symbol: "!", text: "Susulan" },
  { month: "Apr", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Mei", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Jun", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Jul", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Agu", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Sep", status: "absen", symbol: "-", text: "Absen" },
  { month: "Okt", status: "hadir", icon: "check", text: "Hadir" },
  { month: "Nov", status: "belum", symbol: "•", text: "Belum" },
  { month: "Des", status: "belum", symbol: "•", text: "Belum" },
];

const VISIT_HISTORY = [
  {
    date: "12 Feb 2026",
    age: "14 Bulan",
    bbTb: "9.8 kg / 78 cm",
    statusLabel: "N (Naik Sesuai)",
    pmt: "Bubur Kacang Ijo + Telur Rebus",
    pmtSub: "Kapsul Vitamin A Merah",
    note: "Motorik sangat lincah, sudah mulai berjalan mandiri. Lanjutkan menu seimbang.",
  },
  {
    date: "12 Jan 2026",
    age: "13 Bulan",
    bbTb: "9.4 kg / 77 cm",
    statusLabel: "N (Naik Sesuai)",
    pmt: "Puding Kelor & Biskuit Balita",
    pmtSub: "",
    note: "Pemberian ASI dilanjutkan hingga usia 2 tahun diselingi makanan keluarga.",
  },
  {
    date: "10 Des 2025",
    age: "12 Bulan",
    bbTb: "9.1 kg / 76 cm",
    statusLabel: "N (Naik Sesuai)",
    pmt: "Nasi Tim Hati Ayam Sayur",
    pmtSub: "",
    note: "Evaluasi tumbuh kembang 1 tahun lengkap. Respon bahasa aktif mengucap mama/papa.",
  },
  {
    date: "11 Nov 2025",
    age: "11 Bulan",
    bbTb: "8.7 kg / 74.5 cm",
    statusLabel: "N (Naik Sesuai)",
    pmt: "Sup Ikan Kembung Tahu",
    pmtSub: "",
    note: "Nafsu makan stabil. Ingatkan jadwal imunisasi campak bulan depan.",
  },
];

const DEFAULT_IMMUNIZATIONS = [
  {
    id: "hb0",
    vaksin: "Hepatitis B (HB-0)",
    tanggal: "15 Des 2024",
    usia: "0 Bulan (24 jam lahir)",
    catatan: "Diberikan di Rumah Sakit Bersalin, paha kanan.",
  },
  {
    id: "bcg",
    vaksin: "BCG & Polio Tetes 1",
    tanggal: "12 Jan 2025",
    usia: "1 Bulan",
    catatan: "Scar BCG terbentuk baik di lengan kanan atas.",
  },
  {
    id: "dpt1",
    vaksin: "DPT-HB-Hib 1, Polio 2 & PCV 1",
    tanggal: "10 Feb 2025",
    usia: "2 Bulan",
    catatan: "Reaksi demam ringan 1 hari, tertangani paracetamol.",
  },
  {
    id: "dpt2",
    vaksin: "DPT-HB-Hib 2, Polio 3 & PCV 2",
    tanggal: "11 Mar 2025",
    usia: "3 Bulan",
    catatan: "Kondisi sehat tanpa keluhan ikutan (KIPI).",
  },
  {
    id: "dpt3",
    vaksin: "DPT-HB-Hib 3, Polio 4 & IPV",
    tanggal: "14 Apr 2025",
    usia: "4 Bulan",
    catatan: "Imunisasi dasar lengkap tahap bayi awal.",
  },
  {
    id: "mr",
    vaksin: "Campak-Rubella (MR)",
    tanggal: "15 Sep 2025",
    usia: "9 Bulan",
    catatan: "Imunisasi MR primer tuntas di Posyandu Melati.",
  },
];

const WEIGHT_POINTS = [
  { age: "0 bln", val: "3.4 kg", delta: "Lahir", x: 55, y: 190 },
  { age: "2 bln", val: "5.2 kg", delta: "+900 gr", x: 118, y: 158 },
  { age: "4 bln", val: "6.6 kg", delta: "+700 gr", x: 181, y: 129 },
  { age: "6 bln", val: "7.6 kg", delta: "+500 gr", x: 244, y: 109 },
  { age: "8 bln", val: "8.3 kg", delta: "+350 gr", x: 307, y: 97 },
  { age: "10 bln", val: "8.9 kg", delta: "+300 gr", x: 370, y: 88 },
  { age: "12 bln", val: "9.4 kg", delta: "+300 gr", x: 433, y: 80 },
  { age: "14 bln", val: "9.8 kg", delta: "+400 gr", x: 496, y: 71 },
];

const HEIGHT_POINTS = [
  { age: "0 bln", val: "50.0 cm", delta: "Lahir", x: 55, y: 188 },
  { age: "2 bln", val: "58.2 cm", delta: "+4.1 cm", x: 118, y: 162 },
  { age: "4 bln", val: "64.0 cm", delta: "+2.9 cm", x: 181, y: 140 },
  { age: "6 bln", val: "67.8 cm", delta: "+1.9 cm", x: 244, y: 122 },
  { age: "8 bln", val: "71.0 cm", delta: "+1.6 cm", x: 307, y: 107 },
  { age: "10 bln", val: "74.0 cm", delta: "+1.5 cm", x: 370, y: 93 },
  { age: "12 bln", val: "76.5 cm", delta: "+1.2 cm", x: 433, y: 82 },
  { age: "14 bln", val: "78.0 cm", delta: "+1.0 cm", x: 496, y: 73 },
];

export default function DataBalita({
  user,
  toddlers = [],
  growthRecords = [],
  immunizations = [],
  selectedChildId,
  onSelectChild,
  onNavigate,
  onLogout,
}) {
  const childOptions = getChildOptionsForUser(toddlers, user);

  const [localChildId, setLocalChildId] = useState(childOptions[0].id_balita);
  const [chartTab, setChartTab] = useState("bb");
  const [activePointIdx, setActivePointIdx] = useState(7);
  const [showImmunization, setShowImmunization] = useState(true);

  const activeChild = resolveActiveChild(childOptions, selectedChildId ?? localChildId);
  const fullName = activeChild.nama_balita;
  const ageMonths = calculateAgeMonths(activeChild.tanggal_lahir);
  const latestGrowth = getLatestGrowthForChild(growthRecords, activeChild.id_balita);

  const handleSelectChild = (id) => {
    setLocalChildId(id);
    onSelectChild?.(id);
  };

  const extraImms = immunizations
    .filter((im) => im.id_balita === activeChild.id_balita)
    .map((im) => ({
      id: im.id_riwayat,
      vaksin: im.nama_imunisasi,
      tanggal: im.tanggal_diberikan,
      usia: `${ageMonths} Bulan`,
      catatan: im.catatan_kipi || "Dicatat oleh kader posyandu.",
    }));

  const combinedImmunizations = [...DEFAULT_IMMUNIZATIONS, ...extraImms];
  const chartPoints = chartTab === "bb" ? WEIGHT_POINTS : HEIGHT_POINTS;
  const activePt = chartPoints[activePointIdx] || chartPoints[chartPoints.length - 1];

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="data-balita"
        user={user}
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
                <span className="hero-tag-green">&bull; Tumbuh Kembang Prima</span>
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
                  Posyandu Melati RW 03
                </span>
              </p>
            </div>
          </div>

          {childOptions.length > 1 && (
            <select
              aria-label="Pilih anak"
              className="hero-select-glass"
              value={activeChild.id_balita}
              onChange={(e) => handleSelectChild(Number(e.target.value))}
            >
              {childOptions.map((c) => (
                <option key={c.id_balita} value={c.id_balita}>
                  {c.nama_balita}
                </option>
              ))}
            </select>
          )}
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
              <span className="soft-pill is-blue">&bull; Normal / Ideal</span>
            </div>
          </article>

          <article className="kpi-card is-plum">
            <div className="kpi-top">
              <span className="kpi-label">STATUS GIZI (WHO)</span>
              <span className="kpi-icon-badge is-plum">
                <Icon name="shield" size={16} />
              </span>
            </div>
            <div className="kpi-metric-row">
              <span className="kpi-number is-plum">Gizi Baik</span>
            </div>
            <div className="kpi-bottom">
              <span>Z-Score: +0.24 SD</span>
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
              <span className="kpi-number is-sm">DPT-HB-Hib 3 &amp; Polio 4</span>
            </div>
            <div className="kpi-bottom">
              <span>12 Feb 2026</span>
              <span className="soft-pill is-green">
                <Icon name="check" size={11} strokeWidth={2.5} />
                Lengkap Usia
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
                  Pemantauan trajektori penambahan bobot dan tinggi badan usia 0 hingga 24 bulan.
                </p>
              </div>

              <div className="chart-toggle-pills">
                <button
                  type="button"
                  className={`chart-toggle-btn ${chartTab === "bb" ? "is-active" : ""}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  onClick={() => setChartTab("bb")}
                >
                  <Icon name="scale" size={14} />
                  <span>Berat Badan (BB/U)</span>
                </button>
                <button
                  type="button"
                  className={`chart-toggle-btn ${chartTab === "tb" ? "is-active" : ""}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  onClick={() => setChartTab("tb")}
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

                <polyline
                  fill="none"
                  stroke="#7d1d66"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                />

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
                    fontWeight={label === activePt.age ? "800" : "600"}
                    fill={label === activePt.age ? "#7d1d66" : "#64748b"}
                  >
                    {label}
                  </text>
                ))}

                {chartPoints.map((pt, idx) => {
                  const isActive = idx === activePointIdx;
                  return (
                    <g
                      key={pt.age}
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

                <g
                  transform={`translate(${Math.min(640, Math.max(40, activePt.x - 68))}, ${Math.max(8, activePt.y - 54)})`}
                >
                  <rect width="136" height="40" rx="10" fill="#4b123f" />
                  <text x="68" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fde047">
                    Usia {activePt.age.replace("bln", "Bulan")}
                  </text>
                  <text x="68" y="31" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
                    {activePt.val} ({activePt.delta})
                  </text>
                </g>
              </svg>
            </div>
          </article>

          <article className="card">
            <div className="inline-title-row">
              <h2>Log kehadiran 12 bulan</h2>
              <span>Tahun 2026</span>
            </div>

            <div className="month-log-grid">
              {ATTENDANCE_LOG.map((m) => (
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
                <span className="card-subtext">4 Kunjungan Terakhir</span>
              </div>

              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>TANGGAL / USIA</th>
                      <th>BB / TB</th>
                      <th>STATUS KMS</th>
                      <th>PMT &amp; SUPLEMEN</th>
                      <th>CATATAN KADER / BIDAN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VISIT_HISTORY.map((row) => (
                      <tr key={row.date}>
                        <td>
                          <div className="fw-bold">{row.date}</div>
                          <div className="card-subtext" style={{ fontSize: "11.5px", marginTop: 0 }}>
                            {row.age}
                          </div>
                        </td>
                        <td className="fw-bold">{row.bbTb}</td>
                        <td>
                          <span className="status-pill is-naik">&bull; {row.statusLabel}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{row.pmt}</div>
                          {row.pmtSub && (
                            <div style={{ fontSize: "11px", color: "var(--plum-primary)", fontWeight: 700 }}>
                              {row.pmtSub}
                            </div>
                          )}
                        </td>
                        <td style={{ color: "#475569", fontSize: "12px" }}>{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                className="card-footer-link"
                style={{ paddingTop: "12px", borderTop: "1px solid var(--border-soft)" }}
              >
                <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 500 }}>
                  Menampilkan 4 dari 14 total pencatatan
                </span>
                <button type="button" className="card-link" onClick={() => onNavigate("kunjungan")}>
                  Lihat Semua Kunjungan (KMS Lengkap) &rarr;
                </button>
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
                      <strong style={{ fontSize: "13.5px" }}>Vitamin A Merah</strong>
                      <span className="soft-pill is-green">
                        <Icon name="check" size={11} strokeWidth={2.5} />
                        Selesai
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      Diberikan dosis 200.000 IU pada Bulan Penimbangan Februari 2026.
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
                      <span className="soft-pill is-green">
                        <Icon name="check" size={11} strokeWidth={2.5} />
                        Selesai
                      </span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      Albendazole suspensi pencegahan kecacingan telah diminum di Posyandu.
                    </p>
                  </div>
                </div>

                <div className="suplemen-card-item is-upcoming">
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
                      <span className="soft-pill is-plum">Mendatang</span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b" }}>
                      Booster usia 18 bulan (Jadwal: Agustus 2026).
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
                  <p className="card-subtext">Catatan vaksin yang telah diberikan kepada anak</p>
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

            {showImmunization && (
              <>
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
                      {combinedImmunizations.map((imm) => (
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

                <div className="imm-complete-bar">
                  <span style={{ color: "#059669", display: "inline-flex" }}>
                    <Icon name="check-circle" size={17} />
                  </span>
                  <span>
                    Status Imunisasi Dasar: <strong>LENGKAP</strong> (Menunggu Booster Usia 18 Bulan)
                  </span>
                </div>
              </>
            )}
          </article>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
