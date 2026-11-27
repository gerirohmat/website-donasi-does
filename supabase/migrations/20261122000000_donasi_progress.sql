-- Donasi langsung (QRIS / transfer yayasan) dengan konfirmasi manual admin dan progress publik.
-- Jalankan SETELAH semua migrasi sebelumnya. Aman dijalankan ulang (idempotent).
-- Perlu persetujuan pemilik sebelum diterapkan ke database live (README §8).

-- 0. Prasyarat ----------------------------------------------------------------
-- Sama persis dengan definisi di 20261028000000_fix_rls.sql. Diulang di sini agar migrasi ini
-- tetap jalan di database yang belum menjalankan migrasi tersebut.
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid() AND aktif = TRUE);
$$;

-- 1. Kolom baru --------------------------------------------------------------
ALTER TABLE public.donation_requests
  ADD COLUMN IF NOT EXISTS donor_contact TEXT,
  ADD COLUMN IF NOT EXISTS admin_note TEXT,
  ADD COLUMN IF NOT EXISTS verified_amount_rupiah INTEGER,
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

ALTER TABLE public.payment_channels
  ADD COLUMN IF NOT EXISTS bank_name TEXT,
  ADD COLUMN IF NOT EXISTS account_number TEXT,
  ADD COLUMN IF NOT EXISTS account_holder TEXT,
  ADD COLUMN IF NOT EXISTS qris_image_path TEXT;

-- 2. Validasi request publik --------------------------------------------------
-- Publik hanya boleh mengisi data niat donasi; kolom verifikasi selalu dikosongkan.
CREATE OR REPLACE FUNCTION public.validate_donation_request_name()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.anonymous = false AND (NEW.donor_name IS NULL OR TRIM(NEW.donor_name) = '') THEN
    RAISE EXCEPTION 'Nama donatur wajib diisi untuk donasi non-anonim';
  END IF;
  IF NEW.donor_contact IS NULL OR LENGTH(TRIM(NEW.donor_contact)) < 6 THEN
    RAISE EXCEPTION 'Nomor WhatsApp atau email wajib diisi';
  END IF;
  IF NEW.intended_amount_rupiah < 10000 THEN
    RAISE EXCEPTION 'Nominal donasi minimal Rp10.000';
  END IF;
  IF NEW.need_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.needs WHERE id = NEW.need_id AND room_id = NEW.room_id
  ) THEN
    RAISE EXCEPTION 'Kebutuhan tidak ditemukan pada ruangan tersebut';
  END IF;
  NEW.status := 'pending';
  NEW.admin_note := NULL;
  NEW.verified_amount_rupiah := NULL;
  NEW.verified_by := NULL;
  NEW.verified_at := NULL;
  RETURN NEW;
END;
$$;

-- 3. Progress publik (hanya angka agregat, tanpa data donatur) -----------------
CREATE OR REPLACE FUNCTION public.get_public_room_progress()
RETURNS TABLE (room_id UUID, svg_area_id TEXT, target_rupiah INTEGER, collected_rupiah INTEGER)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.svg_area_id, get_room_target(r.id), get_room_collected(r.id)::INTEGER
  FROM rooms r
  WHERE r.publication_status = 'published';
$$;

CREATE OR REPLACE FUNCTION public.get_public_need_progress()
RETURNS TABLE (need_id UUID, room_id UUID, target_rupiah INTEGER, collected_rupiah INTEGER)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT n.id, n.room_id, get_need_target(n.id), get_need_collected(n.id)
  FROM needs n
  JOIN rooms r ON r.id = n.room_id
  WHERE n.publication_status = 'published'
    AND n.lifecycle_status = 'active'
    AND r.publication_status = 'published';
$$;

-- Dipakai policy storage: anon boleh unggah bukti hanya untuk request pending yang ada.
CREATE OR REPLACE FUNCTION public.is_pending_donation_request(p_id TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM donation_requests
    WHERE id::TEXT = p_id AND status = 'pending' AND created_at > NOW() - INTERVAL '7 days'
  );
$$;

-- 4. Konfirmasi / tolak oleh admin ------------------------------------------
CREATE OR REPLACE FUNCTION public.verify_donation_request(p_request UUID, p_amount INTEGER, p_note TEXT DEFAULT NULL)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_req donation_requests%ROWTYPE;
  v_receipt UUID;
BEGIN
  IF NOT is_active_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya admin aktif.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Nominal diterima harus positif.';
  END IF;

  SELECT * INTO v_req FROM donation_requests WHERE id = p_request FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Permintaan donasi tidak ditemukan.';
  END IF;
  IF v_req.status <> 'pending' THEN
    RAISE EXCEPTION 'Permintaan donasi sudah diproses (%).', v_req.status;
  END IF;

  INSERT INTO receipts (request_id, channel_id, external_reference, gross_rupiah, fee_rupiah, verified_by, verified_at)
  VALUES (p_request, v_req.channel_id, LEFT(p_request::TEXT, 8), p_amount, 0, auth.uid(), NOW())
  RETURNING id INTO v_receipt;

  INSERT INTO allocations (receipt_id, room_id, need_id, amount_rupiah, created_by)
  VALUES (v_receipt, v_req.room_id, v_req.need_id, p_amount, auth.uid());

  UPDATE donation_requests
  SET status = 'verified', verified_amount_rupiah = p_amount, admin_note = p_note,
      verified_by = auth.uid(), verified_at = NOW()
  WHERE id = p_request;

  INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), 'verify_donation', 'donation_requests', p_request,
          jsonb_build_object('receipt_id', v_receipt, 'amount_rupiah', p_amount,
                             'intended_amount_rupiah', v_req.intended_amount_rupiah));
  RETURN v_receipt;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_donation_request(p_request UUID, p_note TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_active_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya admin aktif.';
  END IF;
  IF p_note IS NULL OR TRIM(p_note) = '' THEN
    RAISE EXCEPTION 'Alasan penolakan wajib diisi.';
  END IF;
  UPDATE donation_requests
  SET status = 'rejected', admin_note = p_note, verified_by = auth.uid(), verified_at = NOW()
  WHERE id = p_request AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Permintaan donasi tidak ditemukan atau sudah diproses.';
  END IF;
  INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), 'reject_donation', 'donation_requests', p_request, jsonb_build_object('note', p_note));
END;
$$;

-- 5. Izin fungsi ---------------------------------------------------------------
REVOKE ALL ON FUNCTION public.get_public_room_progress() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_public_need_progress() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_pending_donation_request(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.verify_donation_request(UUID, INTEGER, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reject_donation_request(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_public_room_progress() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_need_progress() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_pending_donation_request(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_donation_request(UUID, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_donation_request(UUID, TEXT) TO authenticated;

-- Admin perlu membaca receipts/allocations untuk laporan; publik tetap tidak.
DROP POLICY IF EXISTS "Admin baca" ON public.receipts;
CREATE POLICY "Admin baca" ON public.receipts FOR SELECT TO authenticated USING (is_active_admin());
DROP POLICY IF EXISTS "Admin baca" ON public.allocations;
CREATE POLICY "Admin baca" ON public.allocations FOR SELECT TO authenticated USING (is_active_admin());

-- 6. Storage -------------------------------------------------------------------
-- Bukti transfer: privat, maks 5 MB, gambar/PDF. Path: <donation_request_id>/<nama file>.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('donation-proofs', 'donation-proofs', FALSE, 5242880,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET public = FALSE, file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Gambar QRIS yayasan: publik, maks 2 MB.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('payment-assets', 'payment-assets', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET public = TRUE, file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Donatur unggah bukti" ON storage.objects;
CREATE POLICY "Donatur unggah bukti" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'donation-proofs'
              AND public.is_pending_donation_request((storage.foldername(name))[1]));
DROP POLICY IF EXISTS "Admin baca bukti" ON storage.objects;
CREATE POLICY "Admin baca bukti" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'donation-proofs' AND public.is_active_admin());
DROP POLICY IF EXISTS "Admin kelola aset pembayaran" ON storage.objects;
CREATE POLICY "Admin kelola aset pembayaran" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'payment-assets' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'payment-assets' AND public.is_active_admin());
