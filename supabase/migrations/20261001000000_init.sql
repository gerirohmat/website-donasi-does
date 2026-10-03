-- Fase 3: Skema Database Lengkap

-- 1. School Settings
CREATE TABLE school_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_sekolah TEXT NOT NULL,
  instagram_url TEXT,
  mode_prototype BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Admin Profiles
CREATE TABLE admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  peran TEXT CHECK (peran IN ('editor', 'approver')),
  aktif BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Rooms
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  svg_area_id TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  photo_path TEXT,
  publication_status TEXT DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Needs
CREATE TABLE needs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  lifecycle_status TEXT DEFAULT 'active' CHECK (lifecycle_status IN ('active', 'cancelled')),
  publication_status TEXT DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Cost Items (Rincian Biaya)
CREATE TABLE cost_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  need_id UUID REFERENCES needs(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost_rupiah INTEGER NOT NULL CHECK (unit_cost_rupiah > 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Content Revisions
CREATE TABLE content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  proposed_payload JSONB NOT NULL,
  author_id UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approver_id UUID REFERENCES auth.users(id),
  alasan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Payment Channels
CREATE TABLE payment_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jenis TEXT NOT NULL,
  nama TEXT NOT NULL,
  instruksi TEXT,
  aktif BOOLEAN DEFAULT FALSE,
  publication_status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Donation Requests
CREATE TABLE donation_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id),
  need_id UUID REFERENCES needs(id),
  intended_amount_rupiah INTEGER NOT NULL CHECK (intended_amount_rupiah > 0),
  anonymous BOOLEAN DEFAULT FALSE,
  channel_id UUID REFERENCES payment_channels(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Receipts (Penerimaan)
CREATE TABLE receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID REFERENCES donation_requests(id),
  channel_id UUID REFERENCES payment_channels(id),
  external_reference TEXT,
  gross_rupiah INTEGER NOT NULL CHECK (gross_rupiah > 0),
  fee_rupiah INTEGER NOT NULL DEFAULT 0 CHECK (fee_rupiah >= 0),
  net_rupiah INTEGER GENERATED ALWAYS AS (gross_rupiah - fee_rupiah) STORED,
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Allocations (Alokasi Dana)
CREATE TABLE allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_id UUID REFERENCES receipts(id),
  room_id UUID REFERENCES rooms(id),
  need_id UUID REFERENCES needs(id),
  amount_rupiah INTEGER NOT NULL CHECK (amount_rupiah > 0),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Allocation Adjustments (Penyesuaian Alokasi)
CREATE TABLE allocation_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_allocation_id UUID REFERENCES allocations(id),
  destination_allocation_id UUID REFERENCES allocations(id),
  amount_rupiah INTEGER NOT NULL CHECK (amount_rupiah > 0),
  reason TEXT NOT NULL,
  actor_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Public Notices
CREATE TABLE public_notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  adjustment_id UUID REFERENCES allocation_adjustments(id),
  judul TEXT NOT NULL,
  isi TEXT NOT NULL,
  publication_status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Audit Logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Row Level Security

-- Rooms: Publik baca published, admin baca semua
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publik baca published" ON rooms FOR SELECT USING (publication_status = 'published');
CREATE POLICY "Admin baca semua" ON rooms FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_profiles WHERE aktif = TRUE));

-- Needs: Publik baca published, admin baca semua
ALTER TABLE needs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publik baca published" ON needs FOR SELECT USING (publication_status = 'published');
CREATE POLICY "Admin baca semua" ON needs FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_profiles WHERE aktif = TRUE));

-- Cost Items: Admin only
ALTER TABLE cost_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only" ON cost_items FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_profiles WHERE aktif = TRUE));

-- Receipts: Admin only
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only" ON receipts FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_profiles WHERE aktif = TRUE));

-- Allocations: Admin only
ALTER TABLE allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only" ON allocations FOR SELECT USING (auth.uid() IN (SELECT user_id FROM admin_profiles WHERE aktif = TRUE));

-- Donation Requests: Public anonymous access with token
ALTER TABLE donation_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publik baca published rooms" ON donation_requests FOR SELECT USING (
  room_id IN (SELECT id FROM rooms WHERE publication_status = 'published')
);
