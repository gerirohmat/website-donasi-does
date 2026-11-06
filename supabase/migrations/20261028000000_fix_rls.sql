-- Perbaikan RLS. Wajib untuk database baru. Untuk database lama yang sudah berisi data, minta persetujuan pemilik dulu.

-- Helper: apakah user saat ini admin aktif (SECURITY DEFINER agar tidak rekursif RLS)
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid() AND aktif = TRUE);
$$;

-- (a) donation_requests: hapus policy yang membocorkan donor_name
DROP POLICY IF EXISTS "Publik baca published rooms" ON donation_requests;
DROP POLICY IF EXISTS "Public cannot read donation_requests" ON donation_requests;
DROP POLICY IF EXISTS "Public can create donation_requests" ON donation_requests;
-- (e) anon hanya boleh membuat request berstatus pending
CREATE POLICY "Publik buat request pending" ON donation_requests
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE POLICY "Admin ubah request" ON donation_requests
  FOR UPDATE TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

-- (b) Aktifkan RLS di tabel yang belum
ALTER TABLE school_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE allocation_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Baca publik untuk konten yang memang publik
CREATE POLICY "Publik baca sekolah" ON school_settings FOR SELECT USING (TRUE);
CREATE POLICY "Publik baca kanal aktif" ON payment_channels
  FOR SELECT USING (aktif = TRUE AND publication_status = 'published');
CREATE POLICY "Publik baca pemberitahuan" ON public_notices
  FOR SELECT USING (publication_status = 'published');
-- (d) rincian biaya untuk kebutuhan yang dipublikasikan
CREATE POLICY "Publik baca biaya published" ON cost_items FOR SELECT USING (
  need_id IN (SELECT id FROM needs WHERE publication_status = 'published')
);

-- Admin profile: hanya baca miliknya sendiri; pengelolaan admin lewat dashboard Supabase
CREATE POLICY "Admin baca profil sendiri" ON admin_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- (c) Admin: akses penuh (ALL = select/insert/update/delete) pada tabel kelola
CREATE POLICY "Admin kelola" ON school_settings        FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON payment_channels       FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON public_notices         FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON content_revisions      FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON rooms                  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON needs                  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
CREATE POLICY "Admin kelola" ON cost_items             FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());
-- Uang: admin boleh baca & tambah, TIDAK boleh update/delete (koreksi via adjustment)
CREATE POLICY "Admin tambah" ON receipts               FOR INSERT TO authenticated WITH CHECK (is_active_admin());
CREATE POLICY "Admin tambah" ON allocations            FOR INSERT TO authenticated WITH CHECK (is_active_admin());
CREATE POLICY "Admin baca"   ON allocation_adjustments FOR SELECT TO authenticated USING (is_active_admin());
CREATE POLICY "Admin tambah" ON allocation_adjustments FOR INSERT TO authenticated WITH CHECK (is_active_admin());
CREATE POLICY "Admin baca"   ON audit_logs             FOR SELECT TO authenticated USING (is_active_admin());
CREATE POLICY "Admin tambah" ON audit_logs             FOR INSERT TO authenticated WITH CHECK (is_active_admin());
