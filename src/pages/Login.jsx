import { useState } from "react";
import AuthLayout from "../components/AuthLayout";

export default function Login({ onLogin }) {
  const [portalMode, setPortalMode] = useState("ibu");
  const [formData, setFormData] = useState({
    noKontak: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMsg, setForgotMsg] = useState(false);
  const [error, setError] = useState("");

  const isKader = portalMode === "kader";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = onLogin?.(formData);
    if (result && !result.ok) {
      setError(result.error);
    }
  };

  const handleSwitchPortal = (mode) => {
    setPortalMode(mode);
    setError("");
    setForgotMsg(false);
  };

  return (
    <AuthLayout portalMode={portalMode}>
      <div className="auth-portal-row">
        {isKader ? (
          <span className="auth-access-pill">Portal Petugas RW 03</span>
        ) : (
          <span className="auth-access-pill">Akses Khusus Orang Tua</span>
        )}

        <div className="auth-mode-switch" role="tablist" aria-label="Pilih portal masuk">
          <button
            type="button"
            role="tab"
            aria-selected={!isKader}
            className={`auth-mode-btn ${!isKader ? "is-active" : ""}`}
            onClick={() => handleSwitchPortal("ibu")}
          >
            Orang Tua
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isKader}
            className={`auth-mode-btn ${isKader ? "is-active" : ""}`}
            onClick={() => handleSwitchPortal("kader")}
          >
            Kader
          </button>
        </div>
      </div>

      {isKader && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "6px" }}>
          <span className="auth-status-live">
            <span className="auth-status-live-dot" />
            Server Aktif
          </span>
        </div>
      )}

      <div className="auth-header">
        <h2>{isKader ? "Masuk Panel Kader" : "Masuk ke Posyandu Hub"}</h2>
        <p>
          {isKader
            ? "Gunakan NIK atau Nomor HP terdaftar beserta PIN keamanan kader RW 03."
            : "Gunakan nomor kontak dan kata sandi yang telah didaftarkan oleh kader."}
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-phone">
            {isKader ? "NIK atau Nomor HP Kader" : "Nomor Kontak"}
          </label>
          <div className={`auth-input-wrap ${isKader ? "is-filled-bg" : ""}`}>
            <span className="auth-input-icon" aria-hidden="true">
              {isKader ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="9" cy="12" r="2" />
                  <path d="M14 10h4M14 14h3" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              )}
            </span>
            <input
              id="login-phone"
              type="tel"
              name="noKontak"
              placeholder={isKader ? "Contoh: 0812 atau 3174xxxxxxxx" : "Contoh: 081234567890"}
              value={formData.noKontak}
              onChange={handleChange}
              required
            />
          </div>
          {isKader && (
            <span className="auth-input-hint">Nomor yang terdaftar pada SK Pengurus Posyandu RW 03</span>
          )}
        </div>

        <div className="form-group">
          <div className="form-label-row">
            <label htmlFor="login-password">
              {isKader ? "PIN Keamanan / Kata Sandi" : "Kata Sandi"}
            </label>
            <button
              type="button"
              className="form-forgot-btn"
              onClick={() => setForgotMsg((prev) => !prev)}
            >
              {isKader ? "Lupa PIN?" : "Lupa Sandi?"}
            </button>
          </div>
          <div className={`auth-input-wrap ${isKader ? "is-filled-bg" : ""}`}>
            <span className="auth-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder={isKader ? "Masukkan 6-digit PIN atau sandi" : "Masukkan kata sandi"}
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {isKader && (
          <label className="auth-remember-row">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Ingat sesi saya di tablet/perangkat ini</span>
          </label>
        )}

        {forgotMsg && (
          <div className="auth-info-notice">
            <span>
              Hubungi Ketua Kader RW 03 atau Sie Kesehatan (<strong>0812-3456-7890</strong>) untuk
              reset kata sandi / PIN keamanan akun Anda.
            </span>
          </div>
        )}

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="auth-submit-btn">
          Masuk
        </button>
      </form>

      {!isKader && (
        <>
          <div className="auth-divider" />
          <p className="auth-footer">
            Belum punya akun? Hubungi kader Posyandu RW 03 untuk pendaftaran.
          </p>
        </>
      )}
    </AuthLayout>
  );
}
