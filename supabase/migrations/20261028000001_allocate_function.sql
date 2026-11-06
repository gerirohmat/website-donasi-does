-- Fungsi server untuk alokasi dana secara atomik. Wajib untuk database baru. Untuk database lama, minta persetujuan pemilik dulu.

CREATE OR REPLACE FUNCTION public.allocate_receipt(
  p_receipt UUID,
  p_room UUID,
  p_need UUID,
  p_amount INTEGER
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_net_rupiah INTEGER;
  v_allocated_rupiah INTEGER;
  v_allocation_id UUID;
BEGIN
  -- 1. Tolak jika bukan admin aktif
  IF NOT is_active_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya admin aktif yang dapat melakukan alokasi.';
  END IF;

  -- 2. Kunci baris penerimaan untuk mencegah race condition
  SELECT net_rupiah INTO v_net_rupiah
  FROM receipts
  WHERE id = p_receipt
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Penerimaan tidak ditemukan.';
  END IF;

  -- 3. Validasi nominal
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Jumlah alokasi harus positif.';
  END IF;

  -- 4. Hitung total alokasi yang sudah ada untuk receipt ini
  SELECT COALESCE(SUM(amount_rupiah), 0) INTO v_allocated_rupiah
  FROM allocations
  WHERE receipt_id = p_receipt;

  -- 5. Pastikan tidak melebihi net_rupiah
  IF (v_allocated_rupiah + p_amount) > v_net_rupiah THEN
    RAISE EXCEPTION 'Jumlah alokasi melebihi sisa dana bersih penerimaan (Tersisa: %)', (v_net_rupiah - v_allocated_rupiah);
  END IF;

  -- 6. Jika p_need diisi, pastikan room_id cocok
  IF p_need IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM needs WHERE id = p_need AND room_id = p_room) THEN
      RAISE EXCEPTION 'Kebutuhan tidak ditemukan pada ruangan tersebut.';
    END IF;
  END IF;

  -- 7. Insert alokasi
  INSERT INTO allocations (receipt_id, room_id, need_id, amount_rupiah, created_by)
  VALUES (p_receipt, p_room, p_need, p_amount, auth.uid())
  RETURNING id INTO v_allocation_id;

  -- 8. Catat audit log
  INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    'allocate',
    'allocations',
    v_allocation_id,
    jsonb_build_object(
      'receipt_id', p_receipt,
      'room_id', p_room,
      'need_id', p_need,
      'amount_rupiah', p_amount
    )
  );

  RETURN v_allocation_id;
END;
$$;

-- Izin eksekusi
REVOKE ALL ON FUNCTION public.allocate_receipt(UUID, UUID, UUID, INTEGER) FROM anon;
GRANT EXECUTE ON FUNCTION public.allocate_receipt(UUID, UUID, UUID, INTEGER) TO authenticated;
