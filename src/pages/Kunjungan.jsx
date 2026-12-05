import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  calculateAgeMonths,
  getChildOptionsForUser,
  resolveActiveChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

const INITIAL_CHECKLIST = [
  {
    id: "kia",
    label: "Buku KIA / KMS Fisik",
    desc: "Wajib dibawa untuk pencatatan grafik KMS dan verifikasi bidan",
    tag: "Wajib",
    tagTone: "is-plum",
    checked: true,
  },
  {
    id: "kk",
    label: "Fotokopi KK / Kartu NIK Anak",
    desc: "Diperlukan untuk verifikasi data imunisasi balita",
    tag: "Imunisasi",
    tagTone: "is-yellow",
    checked: false,
  },
  {
    id: "wadah",
    label: "Wadah Makan Bersih & Sendok PMT",
    desc: "Untuk pembagian bubur bernutrisi dan puding daun kelor hangat",
    tag: "Eco-Friendly",
    tagTone: "is-green",
    checked: false,
  },
];

const SESSION_RECOMMENDATIONS = [
  {
    id: "pagi",
    badge: "Sesi Pagi",
    timeRange: "08.00 - 09.00",
    title: "Imunisasi & Balita Baru",
    desc: "Ditangani langsung dokter puskesmas, antrean lebih lengang sebelum ramai.",
    capacity: "18 Balita terdaftar",
  },
  {
    id: "santai",
    badge: "Sesi Santai",
    timeRange: "09.00 - 11.00",
    title: "Penimbangan Rutin & PMT",
    desc: "Cocok untuk balita yang hanya timbang badan, ukur lingkar kepala, dan ambil PMT.",
    capacity: "32 Balita terdaftar",
  },
];

const AGENDA_SPECIAL = [
  {
    title: "Pengukuran Antropometri 3 Titik",
    desc: "Berat badan (dacin digital), tinggi badan (stadiometer), dan lingkar kepala (LILA).",
    icon: "ruler",
  },
  {
    title: "Konseling MPASI & Protein Hewani",
    desc: "Konsultasi menu sesuai usia balita bersama Kader Gizi Bu Siti Aminah di Meja 4.",
    icon: "utensils",
  },
  {
    title: "Validasi Jadwal Imunisasi Lanjutan",
    desc: "Pengecekan persiapan booster DPT-HB-Hib pada usia 18 bulan.",
    icon: "clipboard-check",
  },
];

export default function Kunjungan({
  user,
  schedules = [],
  toddlers = [],
  selectedChildId,
  onNavigate,
  onLogout,
}) {
  const childOptions = getChildOptionsForUser(toddlers, user);

  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [selectedSession, setSelectedSession] = useState("pagi");

  const activeChild = resolveActiveChild(childOptions, selectedChildId);
  const ageMonths = calculateAgeMonths(activeChild.tanggal_lahir);

  const activeSchedule =
    schedules.find((s) => s.status_penetapan === "Dikonfirmasi") || schedules[0];

  const readyCount = checklist.filter((item) => item.checked).length;
  const progressPercent = (readyCount / checklist.length) * 100;

  const toggleItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  return (
    <div className="app-shell">
      <HeroHeader activePage="kunjungan" user={user} onNavigate={onNavigate} onLogout={onLogout}>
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
            <span>2 Hari Lagi</span>
          </div>
          <h1 className="hero-title">Persiapan Kunjungan</h1>
          <p className="hero-subtitle">
            Pastikan perlengkapan si kecil lengkap sebelum berangkat ke Balai Pertemuan RW 03.
          </p>
          <div className="hero-meta-row">
            <span className="hero-meta-chip">
              <Icon name="calendar" size={14} />
              {activeSchedule?.tanggal_label || "Kamis, 15 Oktober 2026"}
            </span>
            <span className="hero-meta-chip">
              <Icon name="clock" size={14} />
              {activeSchedule?.waktu_mulai || "08.00"} - {activeSchedule?.waktu_selesai || "11.00"} WIB
            </span>
            <span className="hero-meta-chip">
              <Icon name="pin" size={14} />
              Balai RW 03 Melati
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
        <div className="alert-strip">
          <div className="alert-strip-left">
            <div className="alert-strip-icon">
              <Icon name="megaphone" size={17} />
            </div>
            <div>
              <strong>Pemberian Vitamin A Bulan Oktober Sedang Berlangsung!</strong>
              <span>Pastikan anak tidak dalam kondisi demam tinggi saat menerima kapsul vitamin.</span>
            </div>
          </div>
          <span className="soft-pill is-plum">Prioritas Nasional</span>
        </div>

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
                      onChange={() => toggleItem(item.id)}
                      className="custom-checkbox"
                    />
                    <div>
                      <span className="checklist-label">{item.label}</span>
                      <span className="checklist-sub">{item.desc}</span>
                    </div>
                  </div>
                  <span className={`soft-pill ${item.tagTone}`}>{item.tag}</span>
                </label>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-header-stack">
              <h2>Panduan &amp; Agenda Khusus</h2>
              <p>Diselaraskan dengan data umur perkembangan anak.</p>
            </div>

            <div
              style={{
                backgroundColor: "#fefce8",
                border: "1px solid #fde68a",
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
                  backgroundColor: "#facc15",
                  color: "#3b0d32",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon name="pill" size={18} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "13px" }}>Kapsul Vitamin A Merah</strong>
                  <span className="soft-pill is-yellow">200.000 IU</span>
                </div>
                <p style={{ fontSize: "11.5px", color: "#78350f", marginTop: "2px" }}>
                  Bulan vitamin A serentak untuk daya tahan tubuh dan retina mata sehat.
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
              {AGENDA_SPECIAL.map((item) => (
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
                  <p className="card-subtext">
                    Atur kedatangan agar waktu antre lebih singkat dan nyaman untuk anak.
                  </p>
                </div>
              </div>
              <span className="soft-pill is-plum">2 Sesi Tersedia</span>
            </div>

            <div className="session-2col" style={{ marginBottom: 0 }}>
              {SESSION_RECOMMENDATIONS.map((opt) => {
                const isSelected = selectedSession === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`session-select-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setSelectedSession(opt.id)}
                  >
                    <div className="session-select-top">
                      <span className="soft-pill is-slate">{opt.badge}</span>
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          border: isSelected ? "4px solid var(--plum-primary)" : "2px solid #cbd5e1",
                          backgroundColor: "#ffffff",
                        }}
                      />
                    </div>
                    <div className="session-time-lg">
                      <span>{opt.timeRange}</span>
                      <span className="session-time-unit">WIB</span>
                    </div>
                    <div className="session-card-title">{opt.title}</div>
                    <p className="session-card-desc">{opt.desc}</p>
                    <div className="session-cap" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <Icon name="users" size={13} />
                      {opt.capacity}
                    </div>
                  </button>
                );
              })}
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-header-left">
                <span className="card-title-icon">
                  <Icon name="pin" size={16} />
                </span>
                <h2>Lokasi Posyandu</h2>
              </div>
              <span className="soft-pill is-plum">Radius 350m</span>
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
                <span>Balai RW 03 Melati</span>
              </div>
            </div>

            <strong style={{ display: "block", fontSize: "13.5px", marginBottom: "2px" }}>
              Jl. Melati Indah No. 12, RW 03
            </strong>
            <p className="card-subtext" style={{ marginBottom: "12px" }}>
              Parkir motor luas tersedia di sisi timur balai warga. Akses stroller ramah difabel.
            </p>

            <button
              type="button"
              className="btn-soft-pink btn-full"
              style={{ marginTop: "auto" }}
              onClick={() => window.open("https://maps.google.com", "_blank")}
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
              Hubungi Kader Sie Kesehatan: Bu Siti (0812-3456-7890)
            </span>
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
