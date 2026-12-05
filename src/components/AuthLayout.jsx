import { useState } from "react";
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
  const isKader = portalMode === "kader";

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
            <button
              type="button"
              className="auth-help-btn"
              onClick={() => setHelpOpen((prev) => !prev)}
            >
              <span>Bantuan</span>
              <span aria-hidden="true">&rsaquo;</span>
            </button>
          </div>
        </div>
      </div>

      <main className="auth-main">
        {helpOpen && (
          <div
            style={{
              marginBottom: "14px",
              padding: "12px 16px",
              borderRadius: "14px",
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px rgba(15, 23, 42, 0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              fontSize: "12.5px",
              color: "#334155",
            }}
          >
            <span>
              <strong>Layanan Bantuan RW 03:</strong> Hubungi Kader Sie Kesehatan (Bu Siti:{" "}
              <strong>0812-3456-7890</strong>) atau kunjungi Balai Pertemuan RW 03 untuk aktivasi akun.
            </span>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              style={{
                border: "none",
                background: "#f1f5f9",
                color: "#475569",
                padding: "4px 10px",
                borderRadius: "999px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Tutup
            </button>
          </div>
        )}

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

            {!isKader && (
              <div className="auth-banner-footnote">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6L12 2z" />
                </svg>
                <span>Terintegrasi Layanan Posyandu Balita &amp; KMS Digital</span>
              </div>
            )}
          </aside>

          <section className="auth-form-section">
            <div className="auth-form-container">{children}</div>
          </section>
        </div>
      </main>
    </div>
  );
}
