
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

INSERT INTO jenis_imunisasi (nama_imunisasi, usia_anjuran_bulan)
VALUES
  ('Hepatitis B (HB-0)', 0),
  ('BCG', 1),
  ('Polio Tetes 1 (OPV 1)', 1),
  ('DPT-HB-Hib 1', 2),
  ('Polio Tetes 2 (OPV 2)', 2),
  ('DPT-HB-Hib 2', 3),
  ('Polio Tetes 3 (OPV 3)', 3),
  ('DPT-HB-Hib 3', 4),
  ('Polio Tetes 4 (OPV 4)', 4),
  ('Polio Suntik (IPV 1)', 4),
  ('Campak-Rubella (MR 1)', 9),
  ('DPT-HB-Hib Lanjutan', 18),
  ('Campak-Rubella Lanjutan (MR 2)', 18),
  ('Vitamin A Kapsul Biru (100.000 IU)', 6),
  ('Vitamin A Kapsul Merah (200.000 IU)', 12)
ON CONFLICT (nama_imunisasi) DO NOTHING;
