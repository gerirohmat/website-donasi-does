-- Pelengkap agar urutan migrasi bisa dijalankan dari nol di proyek Supabase baru.
-- Jalankan SETELAH semua migrasi sebelumnya (urut berdasarkan nama file).
-- Aman dijalankan ulang (idempotent).

-- 1. Hak akses tabel untuk Data API.
--    Proyek Supabase baru belum tentu memberi GRANT otomatis ke anon/authenticated.
--    GRANT hanya membuka pintu; baris yang boleh dibaca/ditulis tetap diatur RLS.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT INSERT ON public.donation_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- 2. Satu akun Auth hanya boleh punya satu profil admin.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_profiles_user_id_key'
  ) THEN
    ALTER TABLE public.admin_profiles
      ADD CONSTRAINT admin_profiles_user_id_key UNIQUE (user_id);
  END IF;
END $$;

-- 3. Perbaikan izin allocate_receipt.
--    Fungsi baru otomatis bisa dieksekusi PUBLIC; REVOKE dari anon saja tidak cukup.
--    (Fungsi tetap menolak non-admin di dalamnya, ini lapisan tambahan.)
REVOKE ALL ON FUNCTION public.allocate_receipt(UUID, UUID, UUID, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.allocate_receipt(UUID, UUID, UUID, INTEGER) FROM anon;
GRANT EXECUTE ON FUNCTION public.allocate_receipt(UUID, UUID, UUID, INTEGER) TO authenticated;
