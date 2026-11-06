-- Data contoh untuk database baru (sama dengan data mock di src/domain/rooms.ts dan needs.ts).
-- Jalankan SETELAH semua migrasi. Supabase CLI menjalankan file ini otomatis saat `supabase db reset`.
-- Ini DATA CONTOH, bukan kebutuhan resmi sekolah. Ganti sebelum peluncuran.
-- Tidak ada data uang (receipts/allocations) di sini: progres dana harus dari penerimaan terverifikasi.

-- Pengaturan sekolah (komponen SchoolInfo membaca tepat satu baris).
INSERT INTO school_settings (nama_sekolah, instagram_url, mode_prototype)
SELECT 'DOES University', NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM school_settings);

-- Ruangan. svg_area_id harus sama dengan src/domain/rooms.ts.
INSERT INTO rooms (svg_area_id, nama, publication_status) VALUES
  ('area-kelas-1', 'Ruang Kelas 1', 'published'),
  ('area-mentor',  'Ruang Mentor',  'published'),
  ('area-asrama',  'Asrama',        'published'),
  ('area-toilet',  'Kamar Mandi',   'published'),
  ('area-pantry',  'Dapur',         'published'),
  ('area-aula',    'Aula',          'published')
ON CONFLICT (svg_area_id) DO NOTHING;

-- Kebutuhan + rincian biaya (satu item per kebutuhan; target = quantity × unit_cost).
WITH data(svg_area_id, nama, biaya) AS (VALUES
  ('area-kelas-1', 'Cat Dinding',                     500000),
  ('area-kelas-1', 'Lampu LED',                       200000),
  ('area-kelas-1', 'Papan Tulis',                     750000),
  ('area-mentor',  'Meja Kerja Mentor',              1200000),
  ('area-mentor',  'Kursi Kerja Mentor',              650000),
  ('area-mentor',  'Rak Buku Referensi',              850000),
  ('area-asrama',  'Kasur dan Bantal',               2500000),
  ('area-asrama',  'Lemari Pakaian Siswa',           1800000),
  ('area-asrama',  'Kipas Angin Asrama',              700000),
  ('area-toilet',  'Perbaikan Kran dan Pipa',         600000),
  ('area-toilet',  'Penggantian Keramik Lantai',     1500000),
  ('area-toilet',  'Perlengkapan Kebersihan Toilet',  300000),
  ('area-pantry',  'Kompor dan Regulator Gas',        950000),
  ('area-pantry',  'Peralatan Masak',                 800000),
  ('area-pantry',  'Rak Penyimpanan Bahan Makanan',   650000),
  ('area-aula',    'Sound System Kegiatan',          3500000),
  ('area-aula',    'Kursi Lipat Aula',               2400000),
  ('area-aula',    'Layar Proyektor',                1100000)
),
baru AS (
  INSERT INTO needs (room_id, nama, publication_status)
  SELECT r.id, d.nama, 'published'
  FROM data d
  JOIN rooms r ON r.svg_area_id = d.svg_area_id
  WHERE NOT EXISTS (SELECT 1 FROM needs n WHERE n.room_id = r.id AND n.nama = d.nama)
  RETURNING id, room_id, nama
)
INSERT INTO cost_items (need_id, label, quantity, unit_cost_rupiah)
SELECT b.id, b.nama, 1, d.biaya
FROM baru b
JOIN rooms r ON r.id = b.room_id
JOIN data d ON d.svg_area_id = r.svg_area_id AND d.nama = b.nama;

-- Admin pertama: buat user di Supabase Dashboard → Authentication → Users → Add user,
-- lalu jalankan baris di bawah (ganti email & nama) di SQL Editor.
-- INSERT INTO admin_profiles (user_id, nama, peran)
-- SELECT id, 'Nama Admin', 'approver' FROM auth.users WHERE email = 'admin@contoh.com';
