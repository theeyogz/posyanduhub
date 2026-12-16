import { useState } from "react";
import HeroHeader from "../components/HeroHeader";
import AppFooter from "../components/AppFooter";
import Icon from "../components/Icon";
import {
  buildSparklineCoords,
  calculateAgeMonths,
  formatBirthDateIndo,
  formatShortDateIndo,
  getChildOptionsForUser,
  getGrowthTimelineForChild,
} from "../utils/toddlerHelpers";
import "./Dashboard.css";

export default function Profil({
  user,
  schedules = [],
  toddlers = [],
  growthRecords = [],
  notifications = [],
  onSelectChild,
  onUpdateUser,
  onNavigate,
  onLogout,
}) {
  const [motherForm, setMotherForm] = useState({
    name: user?.name || "",
    noKontak: user?.no_kontak || "",
    password: "",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  const displayChildren = getChildOptionsForUser(toddlers, user);
  const [openChildId, setOpenChildId] = useState(null);

  const displayName = user?.name || "Ibu";
  const avatarInitial = (displayName.replace("Ibu ", "").trim().charAt(0) || "I").toUpperCase();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await onUpdateUser?.({
      name: motherForm.name,
      password: motherForm.password,
    });
    setMotherForm((prev) => ({ ...prev, password: "" }));
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  return (
    <div className="app-shell">
      <HeroHeader
        activePage="profil"
        user={user}
        notifications={notifications}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        <div className="hero-left">
          <div className="hero-pill-badge">
            <Icon name="shield" size={14} />
            <span>Akun Keluarga Terverifikasi &bull; RT {user?.no_rt || "-"}</span>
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
                Data KMS digital dikelola secara berkala bersama kader Posyandu RW 03.
              </p>

              <div
                className={
                  displayChildren.length > 2
                    ? `profil-children-scroll${openChildId !== null ? " is-expanded" : ""}`
                    : "profil-children-list"
                }
              >
                {displayChildren.map((child) => {
                  const childTitle = child.nama_balita;
                  const ageMonths = calculateAgeMonths(child.tanggal_lahir);
                  const timeline = getGrowthTimelineForChild(
                    growthRecords,
                    schedules,
                    child.id_balita
                  );
                  const latestGrowth = timeline.latestMeasured;
                  const sparkCoords = buildSparklineCoords(timeline.measuredAsc, 360, 36);
                  const sparkPath = sparkCoords
                    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x} ${pt.y}`)
                    .join(" ");
                  const isOpen = openChildId === child.id_balita;
                  const statusTone =
                    latestGrowth?.status_gizi === "Naik" || latestGrowth?.status_gizi === "Baru"
                      ? "is-green"
                      : latestGrowth?.status_gizi === "Tidak naik"
                      ? "is-yellow"
                      : "is-slate";
                  return (
                    <div
                      key={child.id_balita}
                      className="accordion-card"
                      style={{ padding: "16px 18px" }}
                    >
                      <button
                        type="button"
                        className="accordion-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenChildId(isOpen ? null : child.id_balita)}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div className="profil-avatar-lg" style={{ width: 44, height: 44 }}>
                            <Icon name="smile" size={21} />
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

                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className={`soft-pill ${statusTone}`}>
                            <Icon name="trending-up" size={13} />
                            {latestGrowth?.status_gizi
                              ? `KMS: ${latestGrowth.status_gizi}`
                              : "Belum Ditimbang"}
                          </span>
                          <span style={{ color: "#64748b", display: "inline-flex" }}>
                            <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={17} />
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="accordion-body">
                          <div style={{ fontSize: "11.5px", color: "#64748b" }}>
                            Penimbangan Terakhir:{" "}
                            {latestGrowth?.tanggal_kegiatan
                              ? formatShortDateIndo(latestGrowth.tanggal_kegiatan)
                              : "Belum ada catatan"}
                          </div>

                          <div className="mini-stat-2col" style={{ marginBottom: 0 }}>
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
                              <span>{ageMonths < 24 ? "Panjang Badan (PB)" : "Tinggi Badan (TB)"}</span>
                              <strong>{latestGrowth?.tinggi_badan_cm || "-"}</strong>{" "}
                              {latestGrowth?.tinggi_badan_cm && <small>cm</small>}
                              <div style={{ fontSize: "11px", fontWeight: 700, color: "#059669" }}>
                                {latestGrowth?.tinggi_badan_cm ? "Tercatat posyandu" : "Belum dicatat"}
                              </div>
                            </div>
                          </div>

                          <div className="sparkline-card" style={{ marginBottom: 0 }}>
                            <div className="sparkline-head">
                              <span>Tren Penimbangan ({timeline.measuredAsc.length} Data)</span>
                              <strong>
                                Hadir {timeline.attendedCount}/{timeline.recordedCount} Sesi
                              </strong>
                            </div>
                            {sparkCoords.length > 0 ? (
                              <svg viewBox="0 0 360 36" width="100%" height="36">
                                <path
                                  d={sparkPath}
                                  fill="none"
                                  stroke="#7d1d66"
                                  strokeWidth="2.8"
                                  strokeLinecap="round"
                                />
                                {sparkCoords.map((pt, i) => {
                                  const isLast = i === sparkCoords.length - 1;
                                  return (
                                    <circle
                                      key={`${pt.x}-${i}`}
                                      cx={pt.x}
                                      cy={pt.y}
                                      r={isLast ? 4.5 : 3.2}
                                      fill={isLast ? "#facc15" : "#7d1d66"}
                                      stroke={isLast ? "#7d1d66" : "#ffffff"}
                                      strokeWidth="1.5"
                                    />
                                  );
                                })}
                              </svg>
                            ) : (
                              <p style={{ fontSize: "11.5px", color: "#64748b", padding: "6px 0" }}>
                                Belum ada catatan penimbangan.
                              </p>
                            )}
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
                      )}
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
          </div>
        </div>
      </main>

      <AppFooter variant="ibu" />
    </div>
  );
}
