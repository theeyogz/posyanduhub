import { useState } from "react";
import HeroHeader from "../../components/HeroHeader";
import AppFooter from "../../components/AppFooter";
import Icon from "../../components/Icon";
import "../Dashboard.css";

function calculateAgeMonths(birthDateStr) {
  if (!birthDateStr) return 0;
  const birth = new Date(birthDateStr);
  const now = new Date("2026-10-15T00:00:00");
  const months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  return Math.max(0, months);
}

export default function KaderWarga({
  user,
  users,
  toddlers,
  onAddIbu,
  onUpdateIbu,
  onAddToddler,
  onUpdateToddler,
  onNavigate,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("balita");
  const [sectionOpen, setSectionOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [formMsg, setFormMsg] = useState({ type: "", text: "" });
  const [actionToast, setActionToast] = useState("");

  const [editingIbuId, setEditingIbuId] = useState(null);
  const [editingToddlerId, setEditingToddlerId] = useState(null);

  const [ibuForm, setIbuForm] = useState({
    name: "",
    no_kontak: "",
    no_rt: "03",
    password: "",
  });

  const ibuList = users.filter((u) => u.role === "ibu");

  const [toddlerForm, setToddlerForm] = useState({
    id_ibu: ibuList[0]?.id_pengguna || "",
    nama_balita: "",
    nik: "",
    tanggal_lahir: "",
    jenis_kelamin: "L",
  });

  const filteredIbu = ibuList.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.no_kontak.includes(search)
  );

  const filteredToddlers = toddlers.filter((t) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    const ibu = ibuList.find((u) => u.id_pengguna === t.id_ibu);
    return (
      t.nama_balita.toLowerCase().includes(query) ||
      (t.nik || "").toLowerCase().includes(query) ||
      (ibu?.name || "").toLowerCase().includes(query)
    );
  });

  const resetIbuForm = () => {
    setEditingIbuId(null);
    setIbuForm({ name: "", no_kontak: "", no_rt: "03", password: "" });
  };

  const resetToddlerForm = () => {
    setEditingToddlerId(null);
    setToddlerForm({
      id_ibu: ibuList[0]?.id_pengguna || "",
      nama_balita: "",
      nik: "",
      tanggal_lahir: "",
      jenis_kelamin: "L",
    });
  };

  const handleStartEditIbu = (ibu) => {
    setActiveTab("ibu");
    setFormMsg({ type: "", text: "" });
    setEditingToddlerId(null);
    setEditingIbuId(ibu.id_pengguna);
    setIbuForm({
      name: ibu.name || "",
      no_kontak: ibu.no_kontak || "",
      no_rt: ibu.no_rt || "03",
      password: "",
    });
  };

  const handleStartEditToddler = (child) => {
    setActiveTab("balita");
    setFormMsg({ type: "", text: "" });
    setEditingIbuId(null);
    setEditingToddlerId(child.id_balita);
    setToddlerForm({
      id_ibu: child.id_ibu || ibuList[0]?.id_pengguna || "",
      nama_balita: child.nama_balita || "",
      nik: child.nik || "",
      tanggal_lahir: child.tanggal_lahir || "",
      jenis_kelamin: child.jenis_kelamin || "L",
    });
  };

  const handleSubmitIbu = (e) => {
    e.preventDefault();
    if (editingIbuId) {
      const res = onUpdateIbu?.(editingIbuId, ibuForm);
      if (res && !res.ok) {
        setFormMsg({ type: "error", text: res.error });
        return;
      }
      setFormMsg({ type: "success", text: "Data akun ibu berhasil diperbarui." });
      resetIbuForm();
      setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
      return;
    }

    const res = onAddIbu(ibuForm);
    if (!res.ok) {
      setFormMsg({ type: "error", text: res.error });
      return;
    }
    setFormMsg({ type: "success", text: "Akun ibu berhasil didaftarkan." });
    resetIbuForm();
    setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
  };

  const handleSubmitToddler = (e) => {
    e.preventDefault();
    if (!toddlerForm.id_ibu || !toddlerForm.nama_balita.trim()) return;

    if (editingToddlerId) {
      const res = onUpdateToddler?.(editingToddlerId, {
        ...toddlerForm,
        id_ibu: Number(toddlerForm.id_ibu),
      });
      if (res && !res.ok) {
        setFormMsg({ type: "error", text: res.error });
        return;
      }
      setFormMsg({ type: "success", text: "Data balita berhasil diperbarui." });
      resetToddlerForm();
      setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
      return;
    }

    const res = onAddToddler({
      ...toddlerForm,
      id_ibu: Number(toddlerForm.id_ibu),
    });

    if (res && !res.ok) {
      setFormMsg({ type: "error", text: res.error });
      return;
    }

    setFormMsg({ type: "success", text: "Data balita berhasil didaftarkan." });
    resetToddlerForm();
    setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
  };

  const getIbu = (idIbu) => ibuList.find((u) => u.id_pengguna === idIbu);

  const triggerExportToast = (label) => {
    setActionToast(`Menyiapkan berkas ${label}...`);
    setTimeout(() => setActionToast(""), 2200);
  };

  const isEditing = activeTab === "balita" ? Boolean(editingToddlerId) : Boolean(editingIbuId);

  return (
    <div className="app-shell">
      <HeroHeader activePage="kader-warga" user={user} onNavigate={onNavigate} onLogout={onLogout}>
        <div className="hero-left">
          <h1 className="hero-title">Warga &amp; Data Balita</h1>
          <p className="hero-subtitle">
            Daftarkan akun ibu berbasis nomor kontak dan kelola data kesehatan tumbuh kembang
            balita RW 03.
          </p>
        </div>
      </HeroHeader>

      <main className="main-container">
        <div className="warga-topbar">
          <div className="tab-bar">
            <button
              type="button"
              className={`tab-btn ${activeTab === "balita" ? "is-active" : ""}`}
              onClick={() => {
                setActiveTab("balita");
                setSearch("");
                setFormMsg({ type: "", text: "" });
                setEditingIbuId(null);
              }}
            >
              <Icon name="smile" size={15} />
              <span>Data Balita</span>
              <span className="tab-count-badge">{toddlers.length}</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === "ibu" ? "is-active" : ""}`}
              onClick={() => {
                setActiveTab("ibu");
                setSearch("");
                setFormMsg({ type: "", text: "" });
                setEditingToddlerId(null);
              }}
            >
              <Icon name="user" size={15} />
              <span>Akun Ibu</span>
              <span className="tab-count-badge">{ibuList.length}</span>
            </button>
          </div>
        </div>

        <article className="card">
          <button
            type="button"
            className="accordion-trigger"
            onClick={() => setSectionOpen((prev) => !prev)}
            style={{ marginBottom: sectionOpen ? "20px" : 0 }}
          >
            <div className="card-header-left">
              <span className="card-title-icon">
                <Icon name={activeTab === "balita" ? "smile" : "user"} size={16} />
              </span>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <strong style={{ fontSize: "16px" }}>
                    {activeTab === "balita" ? "Data Balita" : "Akun Ibu"}
                  </strong>
                  <span className="soft-pill is-plum">
                    {activeTab === "balita" ? toddlers.length : ibuList.length} terdaftar
                  </span>
                </div>
                <span>
                  {activeTab === "balita"
                    ? "Daftar balita dan pendaftaran data balita"
                    : "Daftar akun ibu dan pendaftaran akun baru"}
                </span>
              </div>
            </div>
            <span style={{ color: "#64748b", display: "inline-flex" }}>
              <Icon name={sectionOpen ? "chevron-up" : "chevron-down"} size={17} />
            </span>
          </button>

          {sectionOpen && (
            <div className="warga-split">
              <div>
                <div className="card-header-stack">
                  <h2>{activeTab === "balita" ? "Daftar Balita Terdaftar" : "Daftar Akun Ibu"}</h2>
                  <p>
                    {activeTab === "balita"
                      ? "Klik nama balita untuk mengedit data NIK, tanggal lahir, atau wali."
                      : "Klik nama ibu untuk mengedit data akun dan nomor kontak."}
                  </p>
                </div>

                <div className="input-icon-box" style={{ marginBottom: "14px" }}>
                  <span className="input-icon-left">
                    <Icon name="search" size={15} />
                  </span>
                  <input
                    type="text"
                    className="text-input"
                    placeholder={
                      activeTab === "balita"
                        ? "Cari balita, NIK, atau ibu..."
                        : "Cari nama ibu atau nomor kontak..."
                    }
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {activeTab === "balita" ? (
                  <>
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>NAMA BALITA &amp; NIK</th>
                            <th>IBU / WALI</th>
                            <th>RT</th>
                            <th>USIA / L-P</th>
                            <th>STATUS IMUNISASI</th>
                            <th>AKSI</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredToddlers.length === 0 ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: "center", padding: "24px 16px" }}>
                                <span className="card-subtext">Data balita tidak ditemukan.</span>
                              </td>
                            </tr>
                          ) : (
                            filteredToddlers.map((child, idx) => {
                              const ibu = getIbu(child.id_ibu);
                              const isComplete = idx % 2 === 0;
                              const isSelected = editingToddlerId === child.id_balita;
                              return (
                                <tr
                                  key={child.id_balita}
                                  className={isSelected ? "is-selected-row" : ""}
                                >
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditToddler(child)}
                                      style={{
                                        textAlign: "left",
                                        fontWeight: 700,
                                        color: "var(--plum-primary)",
                                      }}
                                      title="Klik untuk edit data balita"
                                    >
                                      {child.nama_balita}
                                    </button>
                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                      {child.nik}
                                    </div>
                                  </td>
                                  <td>
                                    {ibu ? (
                                      <button
                                        type="button"
                                        onClick={() => handleStartEditIbu(ibu)}
                                        style={{
                                          textAlign: "left",
                                          fontWeight: 600,
                                          color: "var(--text-primary)",
                                        }}
                                        title="Klik untuk edit akun ibu"
                                      >
                                        {ibu.name}
                                      </button>
                                    ) : (
                                      <span>-</span>
                                    )}
                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                      {ibu?.no_kontak || "-"}
                                    </div>
                                  </td>
                                  <td>{ibu?.no_rt || "03"}</td>
                                  <td>
                                    <div style={{ fontWeight: 600 }}>
                                      {calculateAgeMonths(child.tanggal_lahir)} Bulan
                                    </div>
                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                      {child.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                                    </div>
                                  </td>
                                  <td>
                                    <span className={`soft-pill ${isComplete ? "is-plum" : "is-yellow"}`}>
                                      {isComplete ? "Lengkap" : "Perlu Imunisasi"}
                                    </span>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() => onNavigate("kader-catat")}
                                      style={{ color: "#475569", display: "inline-flex" }}
                                      title="Catat layanan balita"
                                    >
                                      <Icon name="dots" size={16} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginTop: "14px",
                        marginBottom: "16px",
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "#64748b" }}>
                        Menampilkan {filteredToddlers.length} balita aktif terdata di RW 03
                      </span>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="btn-outline btn-sm btn-pill"
                          onClick={() => triggerExportToast("Rekap Data Balita (.xlsx)")}
                        >
                          Excel
                        </button>
                      </div>
                    </div>

                    {actionToast && (
                      <p
                        className="save-toast"
                        style={{
                          marginBottom: "10px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Icon name="check" size={14} />
                        {actionToast}
                      </p>
                    )}

                    <div className="kemenkes-box">
                      <strong>Panduan Kader RW 03</strong>
                      <p>Pastikan NIK 16 digit balita sesuai dengan Kartu Keluarga (KK).</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>NAMA IBU</th>
                            <th>NO. KONTAK</th>
                            <th>RT</th>
                            <th>BALITA TERHUBUNG</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredIbu.length === 0 ? (
                            <tr>
                              <td colSpan={4} style={{ textAlign: "center", padding: "24px 16px" }}>
                                <span className="card-subtext">Akun ibu tidak ditemukan.</span>
                              </td>
                            </tr>
                          ) : (
                            filteredIbu.map((ibu) => {
                              const childrenNames = toddlers
                                .filter((t) => t.id_ibu === ibu.id_pengguna)
                                .map((t) => t.nama_balita)
                                .join(", ");
                              const isSelected = editingIbuId === ibu.id_pengguna;
                              return (
                                <tr
                                  key={ibu.id_pengguna}
                                  className={isSelected ? "is-selected-row" : ""}
                                >
                                  <td>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditIbu(ibu)}
                                      style={{
                                        textAlign: "left",
                                        fontWeight: 700,
                                        color: "var(--plum-primary)",
                                      }}
                                      title="Klik untuk edit data ibu"
                                    >
                                      {ibu.name}
                                    </button>
                                  </td>
                                  <td>{ibu.no_kontak}</td>
                                  <td>{ibu.no_rt || "03"}</td>
                                  <td>{childrenNames || "Belum ada"}</td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        marginTop: "14px",
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "#64748b" }}>
                        Menampilkan {filteredIbu.length} akun ibu terdaftar
                      </span>
                      <button
                        type="button"
                        className="btn-outline btn-sm btn-pill"
                        onClick={() => triggerExportToast("Daftar Akun Ibu (.xlsx)")}
                      >
                        Excel
                      </button>
                    </div>
                    {actionToast && (
                      <p
                        className="save-toast"
                        style={{
                          marginTop: "8px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <Icon name="check" size={14} />
                        {actionToast}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="card-blush" style={{ borderRadius: "18px", padding: "22px" }}>
                <div
                  className="card-header-stack"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div>
                    <h2>
                      {activeTab === "balita"
                        ? editingToddlerId
                          ? "Edit Data Balita"
                          : "Pendaftaran Data Balita"
                        : editingIbuId
                        ? "Edit Akun Ibu"
                        : "Pendaftaran Akun Ibu"}
                    </h2>
                    <p>
                      {activeTab === "balita"
                        ? editingToddlerId
                          ? "Perbarui informasi balita yang dipilih."
                          : "Tambahkan data balita ke akun ibu yang sudah terdaftar."
                        : editingIbuId
                        ? "Perbarui data akun ibu yang dipilih."
                        : "Buat akun ibu menggunakan nomor kontak."}
                    </p>
                  </div>

                  {isEditing && (
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => {
                        setFormMsg({ type: "", text: "" });
                        if (activeTab === "balita") resetToddlerForm();
                        else resetIbuForm();
                      }}
                    >
                      Batal
                    </button>
                  )}
                </div>

                {activeTab === "balita" ? (
                  <form className="profil-form" onSubmit={handleSubmitToddler}>
                    <div className="form-field">
                      <label htmlFor="balita-ibu">Akun Ibu / Wali *</label>
                      <select
                        id="balita-ibu"
                        className="select-input"
                        value={toddlerForm.id_ibu}
                        onChange={(e) => setToddlerForm({ ...toddlerForm, id_ibu: e.target.value })}
                        required
                      >
                        {ibuList.map((ibu) => (
                          <option key={ibu.id_pengguna} value={ibu.id_pengguna}>
                            {ibu.name} ({ibu.no_kontak})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="balita-nama">Nama Lengkap Balita *</label>
                      <input
                        id="balita-nama"
                        type="text"
                        className="text-input"
                        placeholder="Contoh: Adek Dimas Prasetyo"
                        value={toddlerForm.nama_balita}
                        onChange={(e) =>
                          setToddlerForm({ ...toddlerForm, nama_balita: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="balita-nik">NIK Balita (16 Digit) *</label>
                      <input
                        id="balita-nik"
                        type="text"
                        inputMode="numeric"
                        maxLength={16}
                        minLength={16}
                        className="text-input"
                        placeholder="3578xxxxxxxxxxxx"
                        value={toddlerForm.nik}
                        onChange={(e) =>
                          setToddlerForm({
                            ...toddlerForm,
                            nik: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-grid-2">
                      <div className="form-field">
                        <label htmlFor="balita-dob">Tanggal Lahir *</label>
                        <input
                          id="balita-dob"
                          type="date"
                          className="text-input"
                          value={toddlerForm.tanggal_lahir}
                          onChange={(e) =>
                            setToddlerForm({ ...toddlerForm, tanggal_lahir: e.target.value })
                          }
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="balita-jk">Jenis Kelamin *</label>
                        <select
                          id="balita-jk"
                          className="select-input"
                          value={toddlerForm.jenis_kelamin}
                          onChange={(e) =>
                            setToddlerForm({ ...toddlerForm, jenis_kelamin: e.target.value })
                          }
                        >
                          <option value="L">Laki-laki</option>
                          <option value="P">Perempuan</option>
                        </select>
                      </div>
                    </div>

                    {formMsg.text && (
                      <p className={formMsg.type === "error" ? "form-error-msg" : "save-toast"}>
                        {formMsg.text}
                      </p>
                    )}

                    <button type="submit" className="btn-primary btn-full">
                      {editingToddlerId ? "Simpan Perubahan Balita" : "Daftarkan Data Balita"}
                    </button>

                    {!editingToddlerId && (
                      <p style={{ fontSize: "11.5px", color: "#64748b" }}>
                        Belum ada akun ibu? Daftarkan melalui menu{" "}
                        <button
                          type="button"
                          onClick={() => setActiveTab("ibu")}
                          style={{ color: "var(--plum-primary)", fontWeight: 700 }}
                        >
                          Akun Ibu
                        </button>{" "}
                        terlebih dahulu.
                      </p>
                    )}
                  </form>
                ) : (
                  <form className="profil-form" onSubmit={handleSubmitIbu}>
                    <div className="form-field">
                      <label htmlFor="ibu-name">Nama Lengkap Ibu *</label>
                      <input
                        id="ibu-name"
                        type="text"
                        className="text-input"
                        placeholder="Contoh: Ibu Rina Rahmawati"
                        value={ibuForm.name}
                        onChange={(e) => setIbuForm({ ...ibuForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-grid-2">
                      <div className="form-field">
                        <label htmlFor="ibu-phone">No. Kontak *</label>
                        <input
                          id="ibu-phone"
                          type="tel"
                          className="text-input"
                          placeholder="08xxxxxxxxxx"
                          value={ibuForm.no_kontak}
                          onChange={(e) => setIbuForm({ ...ibuForm, no_kontak: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor="ibu-rt">Rukun Tetangga (RT) *</label>
                        <select
                          id="ibu-rt"
                          className="select-input"
                          value={ibuForm.no_rt}
                          onChange={(e) => setIbuForm({ ...ibuForm, no_rt: e.target.value })}
                        >
                          <option value="01">RT 01</option>
                          <option value="02">RT 02</option>
                          <option value="03">RT 03</option>
                          <option value="04">RT 04</option>
                          <option value="05">RT 05</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="ibu-pass">
                        {editingIbuId ? "Kata Sandi Baru (Opsional)" : "Kata Sandi Awal"}
                      </label>
                      <input
                        id="ibu-pass"
                        type="text"
                        className="text-input"
                        placeholder={
                          editingIbuId ? "Kosongkan jika tidak diubah" : "posyandu123"
                        }
                        value={ibuForm.password}
                        onChange={(e) => setIbuForm({ ...ibuForm, password: e.target.value })}
                        required={!editingIbuId}
                      />
                      <span style={{ fontSize: "11px", color: "#64748b" }}>
                        Min. 6 Karakter &bull; Bisa diubah secara mandiri oleh ibu setelah login.
                      </span>
                    </div>

                    {formMsg.text && (
                      <p className={formMsg.type === "error" ? "form-error-msg" : "save-toast"}>
                        {formMsg.text}
                      </p>
                    )}

                    <button type="submit" className="btn-primary btn-full">
                      {editingIbuId ? "Simpan Perubahan Ibu" : "Daftarkan Akun Ibu"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </article>
      </main>

      <AppFooter variant="kader" />
    </div>
  );
}
