import { useEffect, useRef, useState } from "react";
import "../pages/Auth.css";

const ORANG_TUA_HIGHLIGHTS = [
  { text: "Jadwal, lokasi, dan status hari H yang jelas" },
  { text: "Hitung mundur dan daftar barang bawaan" },
  { text: "Riwayat kehadiran dan status gizi anak" },
];

const KADER_HIGHLIGHTS = [
  {
    title: "Kontrol status Hari H & sesi warga",
    desc: "Pantau antrean kedatangan meja 1 hingga 5 saat hari posyandu.",
  },
  {
    title: "Pendataan ibu dan balita terintegrasi",
    desc: "Kelola data buku KIA, NIK keluarga, serta daftar warga RW 03.",
  },
  {
    title: "Antropometri & grafik KMS instan",
    desc: "Perhitungan status gizi KBM dan grafik penimbangan balita.",
  },
];

export function PosyanduMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M7.5 14.5C7.5 19.2 11.3 23 16 23C20.7 23 24.5 19.2 24.5 14.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="11.5" r="3.4" fill="#FACC15" />
    </svg>
  );
}

export default function AuthLayout({ portalMode = "ibu", children }) {
  const [helpOpen, setHelpOpen] = useState(false);
  const helpRef = useRef(null);
  const isKader = portalMode === "kader";

  useEffect(() => {
    if (!helpOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setHelpOpen(false);
    };
    const handleClickOutside = (e) => {
      if (helpRef.current && !helpRef.current.contains(e.target)) {
        setHelpOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [helpOpen]);

  return (
    <div className="auth-page">
      <div className="auth-top-backdrop">
        <div className="auth-topbar">
          <div className="auth-brand">
            <div className="auth-brand-icon" style={{ color: "#ffffff" }}>
              <PosyanduMark size={22} />
            </div>
            <span className="auth-brand-name">Posyandu</span>
            <span className="auth-brand-hub">HUB</span>
          </div>

          <div className="auth-topbar-right">
            <span className="auth-help-pill">
              <span className="auth-help-dot" />
              Butuh bantuan kader? Hubungi RW 03
            </span>
            <div className="auth-help-wrap" ref={helpRef}>
              <button
                type="button"
                className="auth-help-btn"
                aria-expanded={helpOpen}
                onClick={() => setHelpOpen((prev) => !prev)}
              >
                <span>Bantuan</span>
                <span aria-hidden="true">&rsaquo;</span>
              </button>

              {helpOpen && (
                <div className="auth-help-hint" role="dialog" aria-label="Bantuan RW 03">
                  <div className="auth-help-hint-header">
                    <span className="auth-help-hint-title">
                      Bantuan RW 03
                    </span>
                    <button
                      type="button"
                      className="auth-help-hint-close"
                      aria-label="Tutup bantuan"
                      onClick={() => setHelpOpen(false)}
                    >
                      &times;
                    </button>
                  </div>
                  <p className="auth-help-hint-text">
                    Hubungi <strong>Kader Sie Kesehatan RW 03</strong> atau kunjungi{" "}
                    <strong>Balai Pertemuan RW 03</strong> untuk bantuan masuk dan aktivasi akun.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="auth-main">
        <div className="auth-card">
          <aside className="auth-banner">
            <div className="auth-banner-top">
              <div className="auth-logo-square" style={{ color: "#ffffff" }}>
                <PosyanduMark size={32} />
              </div>

              <div className="auth-banner-content">
                {isKader ? (
                  <>
                    <h1>
                      Kelola jadwal, data balita, dan pencatatan layanan posyandu dalam satu sistem
                      terpadu.
                    </h1>
                    <div className="auth-feature-list">
                      {KADER_HIGHLIGHTS.map((item) => (
                        <div key={item.title} className="auth-feature-card">
                          <span className="auth-feature-check is-peach">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          <div className="auth-feature-text">
                            <strong>{item.title}</strong>
                            <span>{item.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <h1>
                      Jadwal posyandu, kesiapan kunjungan, dan tumbuh kembang anak dalam satu tempat.
                    </h1>
                    <p className="auth-banner-desc">
                      Pantau jadwal kunjungan, riwayat imunisasi, dan status gizi balita dalam satu
                      portal keluarga.
                    </p>
                    <div className="auth-feature-list">
                      {ORANG_TUA_HIGHLIGHTS.map((item) => (
                        <div key={item.text} className="auth-feature-card auth-feature-inline">
                          <span className="auth-feature-check">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          <span>{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </aside>

          <section className="auth-form-section">
            <div className="auth-form-container">{children}</div>
          </section>
        </div>
      </main>
    </div>
  );
}
