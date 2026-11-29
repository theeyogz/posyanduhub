import { useState } from "react";
import Navbar from "../../components/Navbar";
import "../Dashboard.css";

function calculateAgeMonths(birthDateStr) {
  if (!birthDateStr) return 0;
  const birth = new Date(birthDateStr);
  const now = new Date();
  const months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  return Math.max(0, months);
}

export default function KaderWarga({
  user,
  users,
  toddlers,
  onAddIbu,
  onAddToddler,
  onNavigate,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("ibu");
  const [search, setSearch] = useState("");
  const [formMsg, setFormMsg] = useState({ type: "", text: "" });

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
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.no_kontak.includes(search)
  );

  const filteredToddlers = toddlers.filter((t) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      t.nama_balita.toLowerCase().includes(query) ||
      (t.nik || "").toLowerCase().includes(query)
    );
  });

  const handleSubmitIbu = (e) => {
    e.preventDefault();
    const res = onAddIbu(ibuForm);
    if (!res.ok) {
      setFormMsg({ type: "error", text: res.error });
      return;
    }
    setFormMsg({ type: "success", text: "Akun ibu berhasil didaftarkan." });
    setIbuForm({ name: "", no_kontak: "", no_rt: "03", password: "" });
    setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
  };

  const handleSubmitToddler = (e) => {
    e.preventDefault();
    if (!toddlerForm.id_ibu || !toddlerForm.nama_balita.trim()) return;

    const res = onAddToddler({
      ...toddlerForm,
      id_ibu: Number(toddlerForm.id_ibu),
    });

    if (res && !res.ok) {
      setFormMsg({ type: "error", text: res.error });
      return;
    }

    setFormMsg({ type: "success", text: "Data balita berhasil ditambahkan." });
    setToddlerForm({
      id_ibu: ibuList[0]?.id_pengguna || "",
      nama_balita: "",
      nik: "",
      tanggal_lahir: "",
      jenis_kelamin: "L",
    });
    setTimeout(() => setFormMsg({ type: "", text: "" }), 2500);
  };

  const getIbuName = (idIbu) =>
    ibuList.find((u) => u.id_pengguna === idIbu)?.name || "-";

  return (
    <div className="app-shell">
      <Navbar activePage="kader-warga" user={user} onNavigate={onNavigate} onLogout={onLogout} />

      <main className="main-container">
        <section className="page-header">
          <h1>Warga &amp; Data Balita</h1>
          <p>Daftarkan akun ibu berbasis nomor kontak dan kelola daftar balita RW 03.</p>
        </section>

        <div className="tab-bar">
          <button
            type="button"
            className={`tab-btn ${activeTab === "ibu" ? "is-active" : ""}`}
            onClick={() => {
              setActiveTab("ibu");
              setSearch("");
              setFormMsg({ type: "", text: "" });
            }}
          >
            Akun Ibu ({ibuList.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "balita" ? "is-active" : ""}`}
            onClick={() => {
              setActiveTab("balita");
              setSearch("");
              setFormMsg({ type: "", text: "" });
            }}
          >
            Data Balita ({toddlers.length})
          </button>
        </div>

        <div className="jadwal-layout">
          <article className="card">
            <div className="card-header">
              <h2>{activeTab === "ibu" ? "Daftar ibu terdaftar" : "Daftar balita terdaftar"}</h2>
              <input
                type="text"
                className="text-input search-input"
                placeholder={
                  activeTab === "ibu" ? "Cari nama / no HP..." : "Cari nama balita / NIK..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {activeTab === "ibu" ? (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>NAMA IBU</th>
                      <th>NOMOR KONTAK</th>
                      <th>RT</th>
                      <th>JUMLAH BALITA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIbu.map((ibu) => {
                      const childCount = toddlers.filter((t) => t.id_ibu === ibu.id_pengguna).length;
                      return (
                        <tr key={ibu.id_pengguna}>
                          <td className="fw-bold">{ibu.name}</td>
                          <td>{ibu.no_kontak}</td>
                          <td>RT {ibu.no_rt || "-"}</td>
                          <td>{childCount} anak</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>NAMA BALITA</th>
                      <th>NIK</th>
                      <th>NAMA IBU</th>
                      <th>L/P</th>
                      <th>TGL LAHIR</th>
                      <th>USIA</th>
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
                      filteredToddlers.map((child) => (
                        <tr key={child.id_balita}>
                          <td className="fw-bold">{child.nama_balita}</td>
                          <td>{child.nik}</td>
                          <td>{getIbuName(child.id_ibu)}</td>
                          <td>{child.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</td>
                          <td>{child.tanggal_lahir}</td>
                          <td>{calculateAgeMonths(child.tanggal_lahir)} bulan</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <article className="card">
            <div className="card-header-stack">
              <h2>{activeTab === "ibu" ? "Daftarkan ibu baru" : "Tambah data balita"}</h2>
              <p>
                {activeTab === "ibu"
                  ? "Nomor kontak akan digunakan ibu untuk masuk ke aplikasi."
                  : "Hubungkan balita dengan akun ibu yang sudah terdaftar."}
              </p>
            </div>

            {activeTab === "ibu" ? (
              <form className="profil-form" onSubmit={handleSubmitIbu}>
                <div className="form-field">
                  <label htmlFor="ibu-name">Nama lengkap ibu</label>
                  <input
                    id="ibu-name"
                    type="text"
                    className="text-input"
                    placeholder="Contoh: Ibu Rina"
                    value={ibuForm.name}
                    onChange={(e) => setIbuForm({ ...ibuForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="ibu-phone">Nomor kontak (login)</label>
                  <input
                    id="ibu-phone"
                    type="tel"
                    className="text-input"
                    placeholder="Contoh: 085612345678"
                    value={ibuForm.no_kontak}
                    onChange={(e) => setIbuForm({ ...ibuForm, no_kontak: e.target.value })}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label htmlFor="ibu-rt">No. RT</label>
                    <input
                      id="ibu-rt"
                      type="text"
                      maxLength={5}
                      className="text-input"
                      value={ibuForm.no_rt}
                      onChange={(e) => setIbuForm({ ...ibuForm, no_rt: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="ibu-pass">Kata sandi awal</label>
                    <input
                      id="ibu-pass"
                      type="text"
                      className="text-input"
                      placeholder="Minimal 6 karakter"
                      value={ibuForm.password}
                      onChange={(e) => setIbuForm({ ...ibuForm, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {formMsg.text && (
                  <p
                    className={formMsg.type === "error" ? "form-error-msg" : "save-toast"}
                    style={{ marginLeft: 0 }}
                  >
                    {formMsg.text}
                  </p>
                )}

                <div>
                  <button type="submit" className="btn-primary">
                    Daftarkan ibu
                  </button>
                </div>
              </form>
            ) : (
              <form className="profil-form" onSubmit={handleSubmitToddler}>
                <div className="form-field">
                  <label htmlFor="balita-ibu">Pilih ibu</label>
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
                  <label htmlFor="balita-nama">Nama lengkap balita</label>
                  <input
                    id="balita-nama"
                    type="text"
                    className="text-input"
                    placeholder="Contoh: Adek Dimas"
                    value={toddlerForm.nama_balita}
                    onChange={(e) => setToddlerForm({ ...toddlerForm, nama_balita: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="balita-nik">NIK balita (16 digit)</label>
                  <input
                    id="balita-nik"
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    minLength={16}
                    className="text-input"
                    placeholder="Masukkan 16 digit NIK balita"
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
                    <label htmlFor="balita-dob">Tanggal lahir</label>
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
                    <label htmlFor="balita-jk">Jenis kelamin</label>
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
                  <p
                    className={formMsg.type === "error" ? "form-error-msg" : "save-toast"}
                    style={{ marginLeft: 0 }}
                  >
                    {formMsg.text}
                  </p>
                )}

                <div>
                  <button type="submit" className="btn-primary">
                    Simpan data balita
                  </button>
                </div>
              </form>
            )}
          </article>
        </div>
      </main>
    </div>
  );
}