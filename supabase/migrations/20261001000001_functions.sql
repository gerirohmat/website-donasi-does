-- Fungsi Perhitungan Saldo

-- Target kebutuhan = jumlah (quantity × unit_cost) dari cost_items
CREATE OR REPLACE FUNCTION get_need_target(need_uuid UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(quantity * unit_cost_rupiah), 0)::INTEGER
  FROM cost_items
  WHERE need_id = need_uuid;
$$ LANGUAGE SQL STABLE;

-- Dana kebutuhan = jumlah alokasi ke kebutuhan
CREATE OR REPLACE FUNCTION get_need_collected(need_uuid UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(amount_rupiah), 0)::INTEGER
  FROM allocations
  WHERE need_id = need_uuid;
$$ LANGUAGE SQL STABLE;

-- Dana ruangan umum = alokasi ke room_id tanpa need_id
CREATE OR REPLACE FUNCTION get_room_general_fund(room_uuid UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(amount_rupiah), 0)::INTEGER
  FROM allocations
  WHERE room_id = room_uuid AND need_id IS NULL;
$$ LANGUAGE SQL STABLE;

-- Target ruangan = jumlah target kebutuhan aktif published
CREATE OR REPLACE FUNCTION get_room_target(room_uuid UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(SUM(get_need_target(id)), 0)::INTEGER
  FROM needs
  WHERE room_id = room_uuid 
    AND lifecycle_status = 'active' 
    AND publication_status = 'published';
$$ LANGUAGE SQL STABLE;

-- Dana ruangan total = dana umum + jumlah dana kebutuhan
CREATE OR REPLACE FUNCTION get_room_collected(room_uuid UUID)
RETURNS INTEGER AS $$
  SELECT get_room_general_fund(room_uuid) + COALESCE(
    (SELECT SUM(get_need_collected(id)) FROM needs WHERE room_id = room_uuid), 
    0
  );
$$ LANGUAGE SQL STABLE;
