import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  calculateAgeMonths,
  formatBirthDateIndo,
  getChildOptionsForUser,
  getLatestGrowthForChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

export default function Profil({
  user,
  toddlers = [],
  growthRecords = [],
  onSelectChild,
  onUpdateUser,
  onNavigate,
  onLogout,
}) {
  const [motherForm, setMotherForm] = useState({
    name: user?.name || "",
    noKontak: user?.no_kontak || "081234567890",
    password: "",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  const displayChildren = getChildOptionsForUser(toddlers, user);

  const displayName = user?.name || "Ibu Maria";
  const avatarInitial = (displayName.replace("Ibu ", "").trim().charAt(0) || "M").toUpperCase();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateUser?.({
      name: motherForm.name,
      password: motherForm.password,
    });
    setMotherForm((prev) => ({ ...prev, password: "" }));
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <div className="app-shell">
      <HeroHeader activePage="profil" user={user} onNavigate={onNavigate} onLogout={onLogout}>
        <div className="hero-left">
          <div className="hero-pill-badge">
            <Icon name="shield" size={14} />
            <span>Akun Keluarga Terverifikasi &bull; RT {user?.no_rt || "03"}</span>
          </div>
          <h1 className="hero-title">Profil &amp; Data Anak</h1>
          <p className="hero-subtitle">
            Kelola informasi identitas akun ibu, verifikasi domisili, serta pantau berkas dan
            riwayat pertumbuhan balita secara terpusat.
          </p>
        </div>

        <div className="hero-right">
          <div className="hero-glass-card">
            <div className="hero-glass-row">
              <div className="hero-glass-icon">{displayChildren.length}</div>
              <div>
                <span className="hero-glass-label">TANGGUNGAN AKTIF</span>
                <strong className="hero-glass-val">{displayChildren.length} Balita Terdaftar</strong>
              </div>
            </div>
          </div>
        </div>
      </HeroHeader>

      <main className="main-container">
        <div className="profil-layout">
          <div className="stack-col">
            <article className="card">
              <div className="profil-head-row">
                <div className="profil-avatar-lg">
                  {avatarInitial}
                  <span className="profil-edit-dot" aria-hidden="true">
                    <Icon name="edit" size={11} />
                  </span>
                </div>
                <div>
                  <h2 style={{ fontSize: "17px", fontWeight: 800 }}>{displayName}</h2>
                  <span className="soft-pill is-plum">Kepala Ibu</span>
                </div>
              </div>

              <form className="profil-form" onSubmit={handleSaveProfile}>
                <div className="form-field">
                  <div className="form-field-head">
                    <label htmlFor="mother-name">Nama Lengkap Sesuai KTP</label>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--plum-primary)" }}>
                      Wajib
                    </span>
                  </div>
                  <div className="input-icon-box">
                    <span className="input-icon-left">
                      <Icon name="user" size={15} />
                    </span>
                    <input
                      id="mother-name"
                      type="text"
                      className="text-input"
                      value={motherForm.name}
                      onChange={(e) => setMotherForm({ ...motherForm, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <div className="form-field-head">
                    <label htmlFor="mother-phone">Nomor Kontak</label>
                  </div>
                  <div className="input-icon-box">
                    <span className="input-icon-left">
                      <Icon name="phone" size={15} />
                    </span>
                    <input
                      id="mother-phone"
                      type="tel"
                      className="text-input is-readonly"
                      value={motherForm.noKontak}
                      readOnly
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="mother-pass">Ubah Kata Sandi</label>
                  <div className="input-icon-box">
                    <span className="input-icon-left">
                      <Icon name="lock" size={15} />
                    </span>
                    <input
                      id="mother-pass"
                      type="password"
                      className="text-input"
                      placeholder="Kosongkan jika tidak diubah"
                      value={motherForm.password}
                      onChange={(e) => setMotherForm({ ...motherForm, password: e.target.value })}
                    />
                  </div>
                </div>

                <div className="profil-submit-wrap">
                  <button type="submit" className="btn-primary btn-full">
                    <Icon name="save" size={15} />
                    <span>Simpan Perubahan Profil</span>
                  </button>
                  {profileSaved && (
                    <span className="save-toast" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <Icon name="check" size={14} />
                      Perubahan profil tersimpan
                    </span>
                  )}
                </div>
              </form>
            </article>

            <article className="card">
              <div className="card-header">
                <div className="card-header-left">
                  <span className="card-title-icon">
                    <Icon name="home" size={16} />
                  </span>
                  <h2>Domisili &amp; Kartu Keluarga</h2>
                </div>
                <span className="soft-pill is-plum">RT {user?.no_rt || "03"} / RW 03</span>
              </div>

              <div className="mini-stat-2col" style={{ marginBottom: 0 }}>
                <div className="mini-stat-tile">
                  <span>STATUS TEMPAT</span>
                  <strong style={{ fontSize: "14px" }}>Warga Tetap</strong>
                  <div className="card-subtext" style={{ fontSize: "11px" }}>
                    Terdata sejak Jan 2025
                  </div>
                </div>
                <div className="mini-stat-tile">
                  <span>FASILITAS KESEHATAN</span>
                  <strong style={{ fontSize: "14px" }}>Puskesmas 01</strong>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#059669" }}>
                    BPJS Aktif Mandiri
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="stack-col">
            <article className="card">
              <div className="card-header" style={{ marginBottom: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <h2>Daftar Anak Terdaftar</h2>
                  <span className="soft-pill is-plum">{displayChildren.length} Balita Aktif</span>
                </div>
              </div>
              <p className="card-subtext" style={{ marginBottom: "16px" }}>
                Data KMS digital dikelola secara berkala bersama kader penimbang Posyandu Melati RW 03.
              </p>

              <div className="profil-children-scroll">
                {displayChildren.map((child) => {
                  const childTitle = child.nama_balita;
                  const ageMonths = calculateAgeMonths(child.tanggal_lahir);
                  const latestGrowth = getLatestGrowthForChild(growthRecords, child.id_balita);
                  return (
                    <div
                      key={child.id_balita}
                      style={{
                        border: "1px solid var(--border-soft)",
                        borderRadius: "18px",
                        padding: "18px",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "space-between",
                          gap: "12px",
                          flexWrap: "wrap",
                          marginBottom: "14px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div className="profil-avatar-lg" style={{ width: 46, height: 46 }}>
                            <Icon name="smile" size={22} />
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              <strong style={{ fontSize: "15.5px" }}>{childTitle}</strong>
                              <span className="soft-pill is-blue">
                                {child.jenis_kelamin === "P" ? "Perempuan" : "Laki-laki"}
                              </span>
                            </div>
                            <span style={{ fontSize: "12px", color: "#64748b" }}>
                              {ageMonths} Bulan &bull; Lahir {formatBirthDateIndo(child.tanggal_lahir)}{" "}
                              &bull; NIK: {child.nik || "-"}
                            </span>
                          </div>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <span className="soft-pill is-green">
                            <Icon name="trending-up" size={13} />
                            Pita Hijau (Normal)
                          </span>
                          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                            Penimbangan Terakhir: 14 Nov
                          </div>
                        </div>
                      </div>

                      <div className="mini-stat-2col">
                        <div className="mini-stat-tile">
                          <span>Berat Badan (BB)</span>
                          <strong style={{ color: "var(--plum-primary)" }}>
                            {latestGrowth?.berat_badan_kg || "-"}
                          </strong>{" "}
                          {latestGrowth?.berat_badan_kg && <small>kg</small>}
                          <div style={{ fontSize: "11px", fontWeight: 700, color: "#059669" }}>
                            {latestGrowth?.status_gizi
                              ? `Status: ${latestGrowth.status_gizi}`
                              : "Belum dicatat"}
                          </div>
                        </div>
                        <div className="mini-stat-tile">
                          <span>Tinggi Badan (TB)</span>
                          <strong>{latestGrowth?.tinggi_badan_cm || "-"}</strong>{" "}
                          {latestGrowth?.tinggi_badan_cm && <small>cm</small>}
                          <div style={{ fontSize: "11px", fontWeight: 700, color: "#059669" }}>
                            {latestGrowth?.tinggi_badan_cm ? "Tercatat posyandu" : "Belum dicatat"}
                          </div>
                        </div>
                      </div>

                      <div className="sparkline-card" style={{ marginBottom: "14px" }}>
                        <div className="sparkline-head">
                          <span>Tren Penimbangan 6 Bulan Terakhir</span>
                          <strong>Teratur 6/6 Hadir</strong>
                        </div>
                        <svg viewBox="0 0 360 36" width="100%" height="36">
                          <path
                            d="M12 26 Q140 20 348 10"
                            fill="none"
                            stroke="#7d1d66"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                          />
                          {[
                            [80, 23],
                            [165, 19],
                            [255, 15],
                            [348, 10],
                          ].map(([x, y], i) => (
                            <circle
                              key={i}
                              cx={x}
                              cy={y}
                              r={i === 3 ? 4.5 : 3.2}
                              fill={i === 3 ? "#facc15" : "#7d1d66"}
                              stroke={i === 3 ? "#7d1d66" : "#ffffff"}
                              strokeWidth="1.5"
                            />
                          ))}
                        </svg>
                      </div>

                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => {
                            onSelectChild?.(child.id_balita);
                            onNavigate("data-balita");
                          }}
                        >
                          <Icon name="trending-up" size={14} />
                          <span>Buka Riwayat Grafik Lengkap</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="dashed-blush-box">
                <span className="card-title-icon">
                  <Icon name="users" size={16} />
                </span>
                <div>
                  <strong style={{ display: "block", fontSize: "13.5px", marginBottom: "2px" }}>
                    Ingin menambahkan balita baru atau adik bayi?
                  </strong>
                  <p style={{ fontSize: "12px", color: "#64748b" }}>
                    Untuk menjaga integritas buku KMS, pendaftaran anak baru diverifikasi langsung
                    oleh kader wilayah RW 03 saat hari penimbangan.
                  </p>
                </div>
              </div>
            </article>

            <article className="card">
              <div className="card-header-stack">
                <h2>Pendamping Posyandu Melati</h2>
                <p>Kader penanggung jawab wilayah RT 01 - RT 05</p>
              </div>

              <div className="mini-stat-2col" style={{ marginBottom: 0 }}>
                <div className="suplemen-card-item">
                  <div className="bidan-avatar" style={{ borderRadius: "50%" }}>
                    BS
                  </div>
                  <div>
                    <strong style={{ display: "block", fontSize: "13px" }}>Ibu Siti Aminah</strong>
                    <span style={{ fontSize: "11.5px", color: "#64748b" }}>
                      Ketua Kader Posyandu RW 03
                    </span>
                  </div>
                </div>
                <div className="suplemen-card-item">
                  <div
                    className="bidan-avatar"
                    style={{ borderRadius: "50%", backgroundColor: "#f59e0b", color: "#ffffff" }}
                  >
                    BA
                  </div>
                  <div>
                    <strong style={{ display: "block", fontSize: "13px" }}>
                      Bidan Anisa, S.Tr.Keb
                    </strong>
                    <span style={{ fontSize: "11.5px", color: "#64748b" }}>
                      Bidan Pembina Puskesmas
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
