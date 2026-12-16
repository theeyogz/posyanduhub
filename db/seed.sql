
INSERT INTO lokasi_posyandu (nama_lokasi, alamat, tautan_maps)
VALUES
  ('Balai Pertemuan RW 03', 'Jl. Dahlia No. 12, Cempaka Putih, RW 03', 'https://maps.google.com'),
  ('Balai RW 03', 'Jl. Melati Indah No. 12, RW 03', 'https://maps.google.com'),
  ('Posyandu Melati RW 03', 'Jl. Melati Indah No. 14, RW 03', 'https://maps.google.com')
ON CONFLICT (nama_lokasi) DO NOTHING;

INSERT INTO jenis_tindakan (nama_tindakan)
VALUES
  ('Timbang'),
  ('Timbang rutin'),
  ('PMT'),
  ('Vitamin A'),
  ('Obat Cacing'),
  ('Edukasi MPASI')
ON CONFLICT (nama_tindakan) DO NOTHING;

-- Selaraskan 4 nama vaksin lama ke penamaan Buku KIA 2025 agar tidak terjadi duplikat saat seed dijalankan ulang
UPDATE jenis_imunisasi
SET nama_imunisasi = 'Polio Suntik 1 (IPV 1)'
WHERE nama_imunisasi = 'Polio Suntik (IPV 1)'
  AND NOT EXISTS (SELECT 1 FROM jenis_imunisasi WHERE nama_imunisasi = 'Polio Suntik 1 (IPV 1)');

UPDATE jenis_imunisasi
SET nama_imunisasi = 'Campak-Rubela 1 (MR 1)'
WHERE nama_imunisasi = 'Campak-Rubella (MR 1)'
  AND NOT EXISTS (SELECT 1 FROM jenis_imunisasi WHERE nama_imunisasi = 'Campak-Rubela 1 (MR 1)');

UPDATE jenis_imunisasi
SET nama_imunisasi = 'DPT-HB-Hib 4 (Lanjutan)'
WHERE nama_imunisasi = 'DPT-HB-Hib Lanjutan'
  AND NOT EXISTS (SELECT 1 FROM jenis_imunisasi WHERE nama_imunisasi = 'DPT-HB-Hib 4 (Lanjutan)');

UPDATE jenis_imunisasi
SET nama_imunisasi = 'Campak-Rubela 2 (MR Lanjutan)'
WHERE nama_imunisasi = 'Campak-Rubella Lanjutan (MR 2)'
  AND NOT EXISTS (SELECT 1 FROM jenis_imunisasi WHERE nama_imunisasi = 'Campak-Rubela 2 (MR Lanjutan)');

INSERT INTO jenis_imunisasi (nama_imunisasi, usia_anjuran_bulan)
VALUES
  ('Hepatitis B (HB-0)', 0),
  ('BCG', 1),
  ('Polio Tetes 1 (OPV 1)', 1),
  ('DPT-HB-Hib 1', 2),
  ('Polio Tetes 2 (OPV 2)', 2),
  ('PCV 1', 2),
  ('Rotavirus 1 (RV 1)', 2),
  ('DPT-HB-Hib 2', 3),
  ('Polio Tetes 3 (OPV 3)', 3),
  ('PCV 2', 3),
  ('Rotavirus 2 (RV 2)', 3),
  ('DPT-HB-Hib 3', 4),
  ('Polio Tetes 4 (OPV 4)', 4),
  ('Polio Suntik 1 (IPV 1)', 4),
  ('Rotavirus 3 (RV 3)', 4),
  ('Campak-Rubela 1 (MR 1)', 9),
  ('Polio Suntik 2 (IPV 2)', 9),
  ('Japanese Encephalitis (JE)', 10),
  ('PCV 3', 12),
  ('DPT-HB-Hib 4 (Lanjutan)', 18),
  ('Campak-Rubela 2 (MR Lanjutan)', 18),
  ('Vitamin A Kapsul Biru (100.000 IU)', 6),
  ('Vitamin A Kapsul Merah (200.000 IU)', 12)
ON CONFLICT (nama_imunisasi) DO NOTHING;
