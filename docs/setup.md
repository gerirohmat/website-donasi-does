# Setup Lokal & Database Baru

Panduan untuk developer yang baru melanjutkan proyek. Aturan kerja dan scope tetap mengikuti `README.md`; baca README dulu.

## 1. Kebutuhan

- Node.js 24 (lihat `.nvmrc`) dan npm.
- Git.
- Opsional: akun Supabase (paket gratis) kalau mau mode `live`.

## 2. Menjalankan secara lokal (mode mock, tanpa database)

```bash
git clone https://github.com/gerirohmat/website-donasi-does.git
cd website-donasi-does
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # buka http://localhost:5173
```

Dengan `VITE_DATA_MODE=mock`, halaman publik memakai data contoh dari `src/domain/`. Supabase tidak diperlukan.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Cek tipe TypeScript + build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build |

Peringatan "Some chunks are larger than 500 kB" saat build itu normal (three.js untuk peta 3D), bukan error.

## 3. Membuat database Supabase baru

1. Buat proyek baru di https://supabase.com/dashboard.
2. Jalankan migrasi **berurutan sesuai nama file** di `supabase/migrations/`:

   | Urutan | File | Isi |
   | --- | --- | --- |
   | 1 | `20261001000000_init.sql` | Semua tabel + RLS awal |
   | 2 | `20261001000001_functions.sql` | Fungsi hitung target/dana |
   | 3 | `20261003000000_add_donor_name.sql` | Kolom `donor_name` + validasi |
   | 4 | `20261003000001_rls_donor_name.sql` | RLS awal `donor_name` |
   | 5 | `20261028000000_fix_rls.sql` | Perbaikan RLS (wajib) |
   | 6 | `20261028000001_allocate_function.sql` | Fungsi `allocate_receipt` |
   | 7 | `20261106000000_setup_database_baru.sql` | GRANT Data API, unique admin, izin fungsi |

   Caranya ada dua:
   - **SQL Editor (paling mudah):** buka Dashboard → SQL Editor, tempel isi tiap file, lalu Run satu per satu sesuai urutan.
   - **Supabase CLI:** `npx supabase login`, lalu `npx supabase link --project-ref <ref>`, lalu `npx supabase db push`.

   Migrasi 4 sengaja membuat policy yang kemudian dihapus/diganti oleh migrasi 5. Jangan lewati atau tukar urutannya.

3. Isi data contoh: jalankan `supabase/seed.sql` di SQL Editor. Isinya 6 ruangan dan 18 kebutuhan yang sama dengan data mock, berstatus published. Tidak ada data uang.
4. Buat admin pertama:
   - Dashboard → Authentication → Users → **Add user** (email + password). Tidak ada pendaftaran admin publik.
   - Di SQL Editor:
     ```sql
     INSERT INTO admin_profiles (user_id, nama, peran)
     SELECT id, 'Nama Admin', 'approver' FROM auth.users WHERE email = 'admin@contoh.com';
     ```
5. Ambil **Project URL** dan **Publishable key** (Dashboard → Project Settings → API Keys), lalu isi `.env`:
   ```env
   VITE_DATA_MODE=live
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   **Jangan pernah** memakai `service_role`/secret key di `.env` frontend.
6. Restart `npm run dev`. Dashboard admin ada di `/admin`.

## 4. Kondisi mode live yang perlu diketahui

- `VITE_DATA_MODE` dipakai oleh `src/services/catalog.ts` dan `src/services/donations.ts`. Mode `mock` menyimpan donasi di localStorage browser dan membuka `/admin` tanpa login (label "Mode demo"). Mode `live` membaca kebutuhan, progress, dan metode pembayaran dari Supabase.
- Donasi langsung (QRIS / rekening yayasan, konfirmasi manual admin) butuh migrasi `20261122000000_donasi_progress.sql`. Migrasi ini menambah kolom donatur, fungsi publik `get_public_room_progress`/`get_public_need_progress` (SECURITY DEFINER, hanya angka), `verify_donation_request`/`reject_donation_request`, serta bucket `donation-proofs` (privat) dan `payment-assets` (QRIS, publik). Rincian: `docs/tasks-donasi-progress.md`.
- Setelah migrasi, buka `/admin` → **Metode Pembayaran** untuk mengunggah gambar QRIS dan mengisi rekening yayasan. Tanpa metode aktif, form donasi menampilkan "Belum ada metode pembayaran aktif".
- Kolom `rooms.photo_path` sudah ada, tapi bucket Supabase Storage untuk foto belum dibuat.
- `AllocationManager` masih insert langsung ke `allocations` (untuk penyesuaian manual). Donasi dari form dialokasikan otomatis oleh `verify_donation_request`.
- Donasi nyata **tidak boleh** diaktifkan tanpa persetujuan pemilik (lihat README).

## 5. Yang tidak ada di repository

| Item | Keterangan |
| --- | --- |
| `.env` | Rahasia lokal; buat dari `.env.example` |
| `node_modules/`, `dist/` | Dibuat ulang lewat `npm install` / `npm run build` |
| File `.blend` di `maps/` (±1,7 GB) | File kerja Blender, bukan aset website. Website hanya memakai `public/maps/3d/campus.glb`. Minta langsung ke pemilik jika perlu mengedit model 3D. |
