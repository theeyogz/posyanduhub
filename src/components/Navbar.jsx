import { useState } from "react";
import { PosyanduMark } from "./AuthLayout";

const IBU_NAV_ITEMS = [
  { id: "beranda", label: "Beranda" },
  { id: "jadwal", label: "Jadwal" },
  { id: "kunjungan", label: "Kunjungan" },
  { id: "data-balita", label: "Data Balita" },
];

const KADER_NAV_ITEMS = [
  { id: "kader-beranda", label: "Ringkasan" },
  { id: "kader-jadwal", label: "Kelola Jadwal" },
  { id: "kader-warga", label: "Warga & Balita" },
  { id: "kader-catat", label: "Catat Layanan" },
];

function NavIcon({ id }) {
  switch (id) {
    case "beranda":
    case "kader-beranda":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "jadwal":
    case "kader-jadwal":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "kunjungan":
    case "kader-catat":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      );
    case "data-balita":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
    case "profil":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "kader-warga":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Navbar({ activePage, onNavigate, onLogout, user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isKader = user?.role === "kader";
  const navItems = isKader ? KADER_NAV_ITEMS : IBU_NAV_ITEMS;
  const homePage = isKader ? "kader-beranda" : "beranda";
  const displayName = user?.name || "Pengguna";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || "P";

  const handleSelectPage = (pageId) => {
    setMenuOpen(false);
    setNotifOpen(false);
    setDrawerOpen(false);
    onNavigate(pageId);
  };

  return (
    <>
      <div className="mobile-topbar">
        <div className="mobile-topbar-left">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Buka navigasi"
            onClick={() => {
              setDrawerOpen(true);
              setMenuOpen(false);
              setNotifOpen(false);
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <a
            href={`#${homePage}`}
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              handleSelectPage(homePage);
            }}
          >
            <div className="brand-badge">
              <PosyanduMark size={18} />
            </div>
            <div className="brand-title-row">
              <span className="brand-title">Posyandu</span>
              <span className="brand-hub-pill">Hub</span>
            </div>
          </a>
        </div>

        <button
          type="button"
          className="mobile-profile-chip"
          onClick={() => setDrawerOpen(true)}
          aria-label="Buka akun dan notifikasi"
        >
          <span className="profile-avatar">{avatarInitial}</span>
          <span className="mobile-profile-name">{displayName}</span>
        </button>
      </div>

      {drawerOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside className={`sidebar-nav ${drawerOpen ? "is-open" : ""}`} aria-label="Sidebar utama">
        <div className="sidebar-brand-row">
          <a
            href={`#${homePage}`}
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              handleSelectPage(homePage);
            }}
          >
            <div className="brand-badge">
              <PosyanduMark size={20} />
            </div>
            <div>
              <div className="brand-title-row">
                <span className="brand-title">Posyandu</span>
                <span className="brand-hub-pill">Hub</span>
              </div>
              <span className="brand-subtitle">
                {isKader ? "Panel Kader RW 03" : "Portal Ibu RW 03"}
              </span>
            </div>
          </a>

          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Tutup navigasi"
            onClick={() => setDrawerOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="sidebar-scroll">
          <p className="sidebar-section-label">{isKader ? "Menu Kader" : "Menu Utama"}</p>
          <nav className="nav-pills" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${activePage === item.id ? "is-active" : ""}`}
                onClick={() => handleSelectPage(item.id)}
              >
                <span className="nav-icon">
                  <NavIcon id={item.id} />
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {!isKader && (
            <>
              <p className="sidebar-section-label" style={{ marginTop: "22px" }}>
                Akun Keluarga
              </p>
              <nav className="nav-pills" aria-label="Menu akun">
                <button
                  type="button"
                  className={`nav-pill ${activePage === "profil" ? "is-active" : ""}`}
                  onClick={() => handleSelectPage("profil")}
                >
                  <span className="nav-icon">
                    <NavIcon id="profil" />
                  </span>
                  <span>Profil &amp; Data Anak</span>
                </button>
              </nav>
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="notif-wrapper">
            <button
              type="button"
              className={`notif-btn ${notifOpen ? "is-open" : ""}`}
              aria-label="Notifikasi"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setMenuOpen(false);
              }}
            >
              <span className="notif-btn-left">
                <span className="notif-icon-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  <span className="notif-dot" />
                </span>
                <span>Notifikasi RW 03</span>
              </span>
              <span className="notif-count-badge">2</span>
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <p className="notif-dropdown-title">Notifikasi RW 03</p>
                {isKader ? (
                  <>
                    <div className="notif-item">
                      <strong>Posyandu Rutin Oktober 2026</strong>
                      <span>Jadwal terkonfirmasi untuk Kamis, 15 Okt pukul 08.00 WIB.</span>
                    </div>
                    <div className="notif-item" style={{ marginBottom: 0 }}>
                      <strong>Prediksi November 2026</strong>
                      <span>1 jadwal bulanan menunggu konfirmasi fix kader.</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="notif-item">
                      <strong>2 Hari Menuju Posyandu!</strong>
                      <span>Kamis, 15 Okt 2026 • Balai Pertemuan RW 03.</span>
                    </div>
                    <div className="notif-item" style={{ marginBottom: 0 }}>
                      <strong>Bulan Vitamin A Oktober</strong>
                      <span>Siapkan Buku KIA/KMS fisik sebelum berangkat.</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="profile-menu-wrapper">
            <button
              type="button"
              className={`profile-btn ${activePage === "profil" || menuOpen ? "is-profile-active" : ""}`}
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
            >
              <span className="profile-avatar">{avatarInitial}</span>
              <span className="profile-text-stack">
                <span className="profile-name">{displayName}</span>
                <span className="profile-sub">
                  {isKader ? "Aktif Bertugas" : `RT ${user?.no_rt || "03"}`}
                </span>
              </span>
              <svg
                className="chevron-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            {menuOpen && (
              <div className="profile-dropdown">
                {!isKader && (
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => handleSelectPage("profil")}
                  >
                    Profil &amp; Data Anak
                  </button>
                )}
                <button
                  type="button"
                  className="dropdown-item is-danger"
                  onClick={() => {
                    setMenuOpen(false);
                    setDrawerOpen(false);
                    onLogout?.();
                  }}
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
