

CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna   SERIAL PRIMARY KEY,
  nama_lengkap  VARCHAR(120) NOT NULL,
  no_kontak     VARCHAR(25)  NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  peran         VARCHAR(15)  NOT NULL CHECK (peran IN ('ibu', 'kader')),
  no_rt         VARCHAR(5)   NOT NULL DEFAULT '03',
  dibuat_pada   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS balita (
  id_balita      SERIAL PRIMARY KEY,
  id_ibu         INTEGER      NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE RESTRICT,
  nama_balita    VARCHAR(120) NOT NULL,
  nik            CHAR(16)     NOT NULL UNIQUE CHECK (nik ~ '^[0-9]{16}$'),
  tanggal_lahir  DATE         NOT NULL,
  jenis_kelamin  CHAR(1)      NOT NULL CHECK (jenis_kelamin IN ('L', 'P')),
  dibuat_pada    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_balita_id_ibu ON balita(id_ibu);

CREATE TABLE IF NOT EXISTS lokasi_posyandu (
  id_lokasi    SERIAL PRIMARY KEY,
  nama_lokasi  VARCHAR(120) NOT NULL UNIQUE,
  alamat       TEXT,
  tautan_maps  TEXT         NOT NULL DEFAULT 'https://maps.google.com'
);

CREATE TABLE IF NOT EXISTS jadwal_posyandu (
  id_jadwal           SERIAL PRIMARY KEY,
  id_lokasi           INTEGER      NOT NULL REFERENCES lokasi_posyandu(id_lokasi) ON DELETE RESTRICT,
  nama_kegiatan       VARCHAR(150) NOT NULL,
  tanggal_kegiatan    DATE         NOT NULL,
  waktu_mulai         TIME         NOT NULL,
  waktu_selesai       TIME         NOT NULL,
  status_penetapan    VARCHAR(25)  NOT NULL DEFAULT 'Belum Dipastikan'
                      CHECK (status_penetapan IN ('Belum Dipastikan', 'Dikonfirmasi')),
  status_hari_h       VARCHAR(20)  NOT NULL DEFAULT 'Belum dibuka'
                      CHECK (status_hari_h IN ('Belum dibuka', 'Dibuka', 'Ditunda', 'Selesai')),
  perkiraan_buka_baru TIME         NULL,
  keterangan_status   TEXT         NULL,
  dibuat_oleh         INTEGER      NULL REFERENCES pengguna(id_pengguna) ON DELETE SET NULL,
  dibuat_pada         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jadwal_tanggal ON jadwal_posyandu(tanggal_kegiatan);

CREATE TABLE IF NOT EXISTS sesi_jadwal (
  id_sesi      SERIAL PRIMARY KEY,
  id_jadwal    INTEGER      NOT NULL REFERENCES jadwal_posyandu(id_jadwal) ON DELETE CASCADE,
  jam_mulai    TIME         NOT NULL,
  jam_selesai  TIME         NOT NULL,
  nama_sesi    VARCHAR(100) NOT NULL,
  deskripsi    TEXT         NULL,
  urutan       SMALLINT     NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_sesi_id_jadwal ON sesi_jadwal(id_jadwal);

CREATE TABLE IF NOT EXISTS catatan_layanan (
  id_catatan       SERIAL PRIMARY KEY,
  id_jadwal        INTEGER       NOT NULL REFERENCES jadwal_posyandu(id_jadwal) ON DELETE CASCADE,
  id_balita        INTEGER       NOT NULL REFERENCES balita(id_balita) ON DELETE CASCADE,
  status_presensi  VARCHAR(15)   NOT NULL CHECK (status_presensi IN ('Hadir', 'Susulan', 'Absen')),
  berat_badan_kg   NUMERIC(5, 2) NULL CHECK (berat_badan_kg IS NULL OR berat_badan_kg > 0),
  tinggi_badan_cm  NUMERIC(5, 2) NULL CHECK (tinggi_badan_cm IS NULL OR tinggi_badan_cm > 0),
  status_gizi      VARCHAR(40)   NULL,
  catatan_kader    TEXT          NULL,
  dicatat_oleh     INTEGER       NULL REFERENCES pengguna(id_pengguna) ON DELETE SET NULL,
  diperbarui_pada  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_catatan_jadwal_balita UNIQUE (id_jadwal, id_balita)
);

CREATE INDEX IF NOT EXISTS idx_catatan_id_balita ON catatan_layanan(id_balita);
CREATE INDEX IF NOT EXISTS idx_catatan_id_jadwal ON catatan_layanan(id_jadwal);

CREATE TABLE IF NOT EXISTS jenis_tindakan (
  id_tindakan    SERIAL PRIMARY KEY,
  nama_tindakan  VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS catatan_layanan_tindakan (
  id_catatan   INTEGER NOT NULL REFERENCES catatan_layanan(id_catatan) ON DELETE CASCADE,
  id_tindakan  INTEGER NOT NULL REFERENCES jenis_tindakan(id_tindakan) ON DELETE RESTRICT,
  PRIMARY KEY (id_catatan, id_tindakan)
);

CREATE TABLE IF NOT EXISTS jenis_imunisasi (
  id_jenis_imunisasi  SERIAL PRIMARY KEY,
  nama_imunisasi      VARCHAR(120) NOT NULL UNIQUE,
  usia_anjuran_bulan  SMALLINT     NULL
);

CREATE TABLE IF NOT EXISTS riwayat_imunisasi (
  id_riwayat          SERIAL PRIMARY KEY,
  id_balita           INTEGER     NOT NULL REFERENCES balita(id_balita) ON DELETE CASCADE,
  id_jenis_imunisasi  INTEGER     NOT NULL REFERENCES jenis_imunisasi(id_jenis_imunisasi) ON DELETE RESTRICT,
  id_jadwal           INTEGER     NULL REFERENCES jadwal_posyandu(id_jadwal) ON DELETE SET NULL,
  tanggal_diberikan   DATE        NOT NULL,
  catatan_kipi        TEXT        NULL,
  dibuat_pada         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_imunisasi_id_balita ON riwayat_imunisasi(id_balita);

CREATE TABLE IF NOT EXISTS ceklist_bawaan (
  id_balita        INTEGER     NOT NULL REFERENCES balita(id_balita) ON DELETE CASCADE,
  kode_item        VARCHAR(60) NOT NULL,
  sudah_siap       BOOLEAN     NOT NULL DEFAULT FALSE,
  diperbarui_pada  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id_balita, kode_item)
);

CREATE INDEX IF NOT EXISTS idx_ceklist_id_balita ON ceklist_bawaan(id_balita);
