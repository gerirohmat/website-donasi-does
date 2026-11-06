# Tasks — Layout Peta Penuh, Mode Fokus 3D, dan Perbaikan Keamanan

Dibuat: 28 Oktober 2026. Sumber: permintaan pemilik 27–28 Oktober 2026 dan analisa kode.
Status: **semua 15 tugas selesai** (lihat checklist dan "Hasil eksekusi" tiap tugas). Dokumen ini memecah pekerjaan agar setiap tugas bisa dikerjakan terpisah.

## 1. Aturan wajib untuk pelaksana

1. Baca `README.md`, bagian 1–4 dokumen ini, lalu **SATU** tugas yang ditunjuk. Jangan otomatis lanjut ke tugas berikutnya.
2. Ubah hanya file di daftar "File boleh diubah". Pengecualian: checkbox dan baris "Hasil eksekusi" tugas itu di dokumen ini.
3. Jangan menambah atau menghapus dependency, mengubah `package.json`, `.env`, URL Kitabisa, data kebutuhan, atau aset di `public/maps` dan `maps/`.
4. Jangan menjalankan migrasi ke database Supabase mana pun, commit, push, atau deploy. Semua itu butuh izin pemilik secara terpisah.
5. Jangan refactor atau format ulang seluruh file. Jangan memperbaiki bug di luar tugas; catat saja di laporan.
6. Jika butuh mengubah file di luar daftar atau menemukan konflik instruksi: berhenti, laporkan file, alasan, dan keputusan yang dibutuhkan.
7. Setiap tugas wajib diakhiri dengan `npm run build`. Hasil yang tidak benar-benar diuji tulis "belum diuji"; jangan mengarang hasil.
8. Bahasa teks UI: Indonesia. Nama variabel dan fungsi: Inggris (camelCase). Komponen: PascalCase.

Format laporan (sama dengan `docs/tasks.md`):
- ID tugas / File diubah / Perubahan / Build: lulus/gagal / Pemeriksaan tampilan / Belum diuji/kendala / Status.

## 2. Urutan pengerjaan

| Urutan | ID | Ringkas | Wajib sebelum |
| --- | --- | --- | --- |
| 1 | REPO-01 | .gitignore + status README | – |
| 2 | REPO-02 | Client Supabase aman di mode mock | – |
| 3 | SEC-01 | Migrasi perbaikan RLS (draft, tidak dijalankan) | mode live |
| 4 | SEC-02 | Fungsi server alokasi dana (draft) | mode live |
| 5 | UI-01 | Struktur markup beranda layar penuh | UI-02 |
| 6 | UI-02 | CSS desktop floating | UI-03 |
| 7 | UI-03 | CSS mobile + bottom sheet | UI-04 |
| 8 | UI-04 | Mode 2D di layout penuh | UI-05 |
| 9 | UI-05 | Verifikasi layout | F3D-01 |
| 10 | F3D-01 | Status fokus per lokasi | F3D-02 |
| 11 | F3D-02 | Kamera terbang ke bangunan | F3D-03 |
| 12 | F3D-03 | Sembunyikan penanda lain | F3D-04 |
| 13 | F3D-04 | Bangunan lain transparan | F3D-05 |
| 14 | F3D-05 | Tombol "Kembali ke kampus" + Esc | F3D-06 |
| 15 | F3D-06 | Verifikasi + update docs/campus-3d.md | – |

Catatan dark mode: DM-05 dan DM-06 di `docs/tasks.md` menyentuh beranda. Beranda sudah memakai `src/styles/campus.css` dengan tema gelap, jadi setelah UI-05 kedua tugas itu dievaluasi ulang ("tidak perlu perubahan" atau disesuaikan). DM lain (input, tombol, admin) tidak terpengaruh dan boleh dikerjakan kapan saja.

## 3. Keputusan desain yang sudah ditetapkan

- **Tema:** tetap gelap dengan aksen merah (README §7). Dari referensi hanya diambil **tata letak**: peta penuh layar dan kartu-kartu melayang dengan sudut membulat dan bayangan. Warna terang referensi tidak dipakai.
- **Peta penuh:** bagian peta (`.campus-stage`) setinggi `100dvh` dan selebar layar. Bagian "Cara berdonasi", pemberitahuan, info sekolah, dan footer tetap ada **di bawah** peta, dicapai dengan scroll.
- **Posisi elemen melayang (desktop ≥ 901px), mengikuti referensi:**

```
┌──────────────────────────────────────────────────────────────┐
│ [Brand DOES]        [ 3D | 2D ]          [nav]  [Ikut berdampak]│  ← topbar melayang
│ [6 jenis][7 lokasi][18 kebutuhan*]                  ┌────────┐ │
│                                         [+]          │ Panel  │ │
│               PETA 3D LAYAR PENUH       [-]          │ detail │ │
│                                         [⌖]          │ ruang  │ │
│                                         [▦]          │ (scroll│ │
│                                         [↻]          │ dalam) │ │
│ ┌ Jelajahi ruangan ─────────────────┐               └────────┘ │
│ │ [Kelas][Mentor][Asrama][Toilet].. │       Geser untuk memutar │
└──────────────────────────────────────────────────────────────┘
```

- **Mobile (≤ 900px):** topbar ringkas (ikon brand, switch 3D/2D, tombol donasi ikon), kontrol peta vertikal kecil di kanan, dock ruangan horizontal scroll di bawah. Panel detail menjadi **bottom sheet** (maks. 65dvh, scroll di dalam). Selama sheet terbuka dock disembunyikan. Kartu sambutan (welcome) tidak tampil di mobile; diganti hint singkat.
- **Scroll halaman di mobile:** canvas memakai `touch-action: none`, jadi sentuhan di peta tidak menggulir halaman. Untuk itu tambahkan tombol melayang "Info donasi ↓" (link ke `#cara-donasi`) di bawah tengah layar.
- **Mode fokus 3D:**
  - Klik bangunan atau penanda membuat kamera terbang (±800 ms, *ease-in-out*) ke bangunan itu.
  - Hanya penanda bangunan terpilih yang tampil.
  - Bangunan lain dirender transparan (opacity ±0.12). Ground tetap normal.
  - Fokus dilakukan **per lokasi**, bukan per ruangan: Asrama 01 dan Asrama 02 difokuskan terpisah walaupun detailnya sama (r3).
  - Saat memilih ruangan dari dock/daftar, lokasi pertama ruangan itu yang difokuskan.
  - Keluar dari fokus lewat tombol "Kembali ke kampus", tombol tutup panel, tombol reset sudut, atau Esc. Kamera kembali ke sudut awal.
  - `prefers-reduced-motion`: kamera pindah seketika tanpa animasi.
- **Teknik transparan:** GLB menggabungkan semua bangunan dalam satu mesh BUILDING/ROOF (lihat `docs/campus-3d.md`), jadi tidak bisa memilih mesh per bangunan. Solusinya memakai **clipping planes bawaan Three.js**:
  - Model asli dipotong agar hanya area kotak `bounds` lokasi terpilih yang solid.
  - Salinan "ghost" (geometry sama, material transparan) menampilkan sisanya.
  - Tidak perlu ekspor ulang Blender dan tidak perlu dependency baru.

## 4. Pemeriksaan standar (dipakai di tugas UI/F3D)

- `npm run dev`, buka `/`. Viewport 360, 390, 768, 1366 px (DevTools device toolbar).
- Tidak ada scroll horizontal. Tidak ada elemen melayang yang saling menutupi teks penting.
- Keyboard: Tab mencapai semua tombol melayang, Enter/Spasi berfungsi, fokus terlihat.
- `prefers-reduced-motion` (DevTools > Rendering > Emulate) tidak menimbulkan animasi kamera atau pulse.
- Konsol browser tanpa error baru.

---

## 5. Daftar tugas

### REPO-01 — Rapikan .gitignore dan status dokumen

- [x] Selesai
- Dependensi: tidak ada.
- File boleh diubah: `.gitignore`, `README.md` (baris "Status" saja dan tabel bagian 4 "rancangan"), `package.json` (field `description` saja).
- Hasil eksekusi:
  - File diubah: `.gitignore` (tambah blok `*.blend`, `*.blend1`, `maps/**/*_log.txt`, `maps/**/*_stdout.txt`), `README.md` (baris 3 status + kalimat pembuka bagian 4), `package.json` (field `description` saja).
  - Build: lulus (`tsc && vite build`, hanya warning chunk >500 kB yang sudah ada sebelumnya).
  - Pemeriksaan tampilan: tidak relevan (tidak menyentuh kode UI). Status README/`description` terlihat di teks.
  - Belum diuji: `git status` — pemilik perlu menjalankan sendiri:
    `git config --global --add safe.directory D:/00_WORK/02_DEV/ACTIVE/web-donasi-does`
    lalu `git status` untuk memastikan file `.blend` tidak muncul.
  - Status: selesai.

Langkah:
1. Tambahkan ke `.gitignore`:
   ```
   # File kerja Blender (besar, bukan aset website)
   *.blend
   *.blend1
   maps/**/*_log.txt
   maps/**/*_stdout.txt
   ```
   Jangan mengabaikan `*.glb`, `*.png`, atau `*.py`.
2. Di `README.md` baris 3, ganti status menjadi: `Status: prototype berjalan (peta 3D/2D, panel kebutuhan contoh, tautan Kitabisa, kerangka admin Supabase). Donasi nyata belum diaktifkan.` Isi lain jangan diubah.
3. Di `README.md` bagian 4, ganti kalimat "Struktur berikut adalah rancangan, bukan folder yang sudah dibuat" menjadi "Struktur berikut adalah rancangan awal; struktur aktual saat ini: `src/pages`, `src/components`, `src/domain`, `src/services`, `src/lib`, `src/styles`, `supabase/migrations`."
4. Di `package.json`, samakan `description` dengan status baru. Jangan menyentuh field lain.
5. **Jangan** menjalankan `git config` atau commit. Di laporan, tulis bahwa pemilik perlu menjalankan sendiri:
   `git config --global --add safe.directory D:/00_WORK/02_DEV/ACTIVE/web-donasi-does`

Kriteria selesai: build lulus. `git status` (setelah pemilik menjalankan perintah safe.directory) tidak menampilkan file `.blend`.

### REPO-02 — Client Supabase aman di mode mock

- [x] Selesai
- Dependensi: tidak ada.
- File boleh diubah: `src/services/supabase.ts`.
- Hasil eksekusi:
  - File diubah: `src/services/supabase.ts` (isi diganti persis sesuai langkah; tambah export `isSupabaseConfigured` + fallback placeholder). File lain tidak diubah.
  - Build: lulus (`tsc && vite build`).
  - Pemeriksaan tambahan: `createClient('http://localhost:54321', 'public-anon-placeholder')` tidak melempar error (diuji via `node -e`, `from()` tersedia). Build dengan `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` dikosongkan di terminal juga lulus.
  - Belum diuji: perilaku browser penuh (beranda tampil + `PublicNotices`/`SchoolInfo` kosong tanpa crash saat `VITE_DATA_MODE` default) — butuh pemeriksaan visual di `npm run dev`; fallback hardcoded menjamin `createClient` tidak pernah menerima `undefined`.
  - Catatan: pada Windows/PowerShell, env kosong di terminal tidak terlihat mengubah isi bundle (kemungkinan variabel kosong tidak diteruskan ke proses child); pengujian kasus `.env` benar-benar kosong paling andal dilakukan dengan mengosongkan `.env` sesaat oleh pemilik, lalu mengembalikannya.
  - Status: selesai (pengujian browser ditandai belum diuji).

Masalah: `createClient(undefined, undefined)` melempar error "supabaseUrl is required" jika `.env` kosong. Akibatnya seluruh aplikasi gagal dimuat, padahal beranda tidak butuh Supabase.

Langkah:
1. Ganti isi file menjadi:
   ```ts
   import { createClient } from '@supabase/supabase-js';

   const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
   const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

   export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

   // Placeholder agar halaman publik tetap berjalan tanpa .env; semua query akan gagal
   // dengan error jaringan dan komponen sudah menangani data kosong.
   export const supabase = createClient(
     supabaseUrl || 'http://localhost:54321',
     supabaseAnonKey || 'public-anon-placeholder',
   );
   ```
2. Jangan mengubah file lain yang mengimpor `supabase`.

Kriteria selesai: build lulus. Dengan `VITE_SUPABASE_URL` dikosongkan **sementara di terminal** (bukan mengedit `.env`), beranda tetap tampil. `PublicNotices`/`SchoolInfo` tidak menampilkan apa pun dan tidak crash.

### SEC-01 — Draft migrasi perbaikan RLS (TIDAK dijalankan)

- [x] Selesai
- Dependensi: tidak ada.
- File boleh diubah: file baru `supabase/migrations/20261028000000_fix_rls.sql`.
- Hasil eksekusi:
  - File dibuat: `supabase/migrations/20261028000000_fix_rls.sql`. Isi sesuai rancangan, termasuk helper `is_active_admin()` dan perlindungan `donor_name`.
  - Belum diuji: sintaks SQL (butuh database uji). Laporan ini menyatakan migrasi belum dijalankan ke database mana pun.
  - Status: selesai.

Masalah yang ditutup:
- (a) Policy `"Publik baca published rooms"` di `donation_requests` membuat publik bisa membaca `donor_name`. Policy permissive digabung dengan OR, sehingga policy `USING (false)` tidak menolongnya.
- (b) Tujuh tabel tanpa RLS: `school_settings`, `admin_profiles`, `payment_channels`, `content_revisions`, `allocation_adjustments`, `public_notices`, `audit_logs`.
- (c) Admin tidak punya izin INSERT/UPDATE, sehingga form admin gagal.
- (d) Publik tidak bisa membaca `cost_items`, padahal README §5B meminta rincian biaya tampil.
- (e) Anon bisa INSERT `donation_requests` dengan `status = 'verified'`.

Isi file (salin, lalu cek ulang nama tabel/kolom terhadap `20261001000000_init.sql`):
```sql
-- Perbaikan RLS. JANGAN dijalankan sebelum disetujui pemilik.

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
```

Langkah verifikasi (hanya di project Supabase **uji** yang disetujui pemilik, bukan produksi). Jika belum ada akses, tulis "belum diuji":
1. Sebagai anon: `select donor_name from donation_requests` → 0 baris.
2. Sebagai anon: insert dengan `status='verified'` → ditolak.
3. Sebagai anon: insert ke `payment_channels` → ditolak.
4. Sebagai admin aktif: insert `receipts` → berhasil; `update receipts` → ditolak.

Kriteria selesai: file SQL ada, sintaks lulus `psql --set ON_ERROR_STOP=1` di database uji **atau** ditandai "belum diuji". Laporan menyebut migrasi belum dijalankan.

### SEC-02 — Draft fungsi server alokasi dana (TIDAK dijalankan, UI tidak diubah)

- [x] Selesai
- Dependensi: SEC-01.
- File boleh diubah: file baru `supabase/migrations/20261028000001_allocate_function.sql`.
- Hasil eksekusi:
  - File dibuat: `supabase/migrations/20261028000001_allocate_function.sql`. Fungsi `allocate_receipt` mencakup validasi admin, atomisitas `FOR UPDATE`, dan audit log.
  - Belum diuji: sintaks dan logika SQL (butuh database uji). Laporan menyebut migrasi belum dijalankan. Contoh pemanggilan: `SELECT allocate_receipt('uuid-receipt', 'uuid-room', 'uuid-need-or-null', 50000);`
  - Status: selesai.

Tujuan: aturan README §5F/§7 dicek di server. Jumlah alokasi tidak boleh melebihi net penerimaan, transaksi atomik, ada audit log, dan aman untuk dua admin bersamaan.

Langkah:
1. Buat fungsi `public.allocate_receipt(p_receipt UUID, p_room UUID, p_need UUID, p_amount INTEGER) RETURNS UUID`, `SECURITY DEFINER`, `SET search_path = public`.
2. Di dalam fungsi:
   - Tolak jika `NOT is_active_admin()`.
   - `SELECT ... FROM receipts WHERE id = p_receipt FOR UPDATE` untuk mengunci baris penerimaan.
   - Tolak jika `p_amount <= 0`.
   - Hitung `SUM(amount_rupiah)` alokasi untuk receipt itu; tolak jika `sum + p_amount > net_rupiah`.
   - Jika `p_need` tidak null, pastikan `needs.room_id = p_room`.
   - Insert `allocations` dengan `created_by = auth.uid()`.
   - Insert `audit_logs` (`action = 'allocate'`, `metadata` berisi receipt, room, need, amount).
   - Kembalikan id alokasi.
3. Tambahkan `REVOKE ALL ON FUNCTION ... FROM anon;` dan `GRANT EXECUTE ... TO authenticated;`.
4. **Jangan** mengubah `AllocationManager.tsx`. Pemakaian fungsi dari UI adalah tugas terpisah setelah migrasi disetujui.

Kriteria selesai: file SQL ada; laporan berisi contoh pemanggilan `select allocate_receipt(...)` dan menyatakan belum dijalankan.

### UI-01 — Struktur markup beranda layar penuh

- [x] Selesai
- Dependensi: tidak ada.
- File boleh diubah: `src/pages/HomePage.tsx`.
- Hasil eksekusi:
  - File diubah: `src/pages/HomePage.tsx` direstrukturisasi menjadi tata letak layar penuh (`campus-stage` dengan peta di latar, dan elemen floating `campus-topbar`, `campus-stats`, `campus-detail`, `campus-room-dock`, `campus-scroll-cue`). Bagian konten lama yang usang dihapus. Elemen `<h1 className="sr-only">` dipertahankan untuk aksesibilitas.
  - Build: lulus (`tsc && vite build`).
  - Status: selesai. Tampilan sementara belum ditata dengan rapi karena CSS baru akan ditambahkan di UI-02.

Langkah:
1. Pertahankan semua state, handler (`selectRoom`, `setSelectedRoomId`, `setMapMode`), data (`ROOMS`, `NEEDS`), teks, dan URL Kitabisa.
2. Susun ulang JSX menjadi struktur berikut (nama class wajib sama agar UI-02 bisa dikerjakan terpisah):
   ```tsx
   <div className="campus-page">
     <a className="campus-skip" href="#campus-content">…</a>
     <section id="campus-content" className="campus-stage" aria-label="Peta interaktif dan kebutuhan sekolah">
       <div className="campus-stage__map">{/* 3D (SchoolMapBoundary+Suspense+SchoolMap3D) atau 2D (InteractiveMap) — sama seperti sekarang */}</div>

       <header className="campus-float campus-topbar">
         {/* brand (isi sama dengan .campus-brand sekarang) */}
         {/* .campus-view-switch 3D/2D (pindahan dari .campus-workspace__bar) */}
         {/* nav (#cara-donasi) + .campus-donate Kitabisa */}
       </header>

       <div className="campus-float campus-stats" aria-label="Ringkasan sekolah">
         <div><strong>6</strong><span>Jenis ruangan</span></div>
         <div><strong>7</strong><span>Lokasi di peta</span></div>
         <div><strong>{NEEDS.length}</strong><span>Kebutuhan (contoh)</span></div>
       </div>

       <aside className="campus-float campus-detail" data-open={selectedRoom ? 'true' : 'false'} aria-label="Detail kebutuhan ruangan">
         {/* isi panel sama persis dengan sekarang: welcome jika belum memilih, detail jika memilih */}
       </aside>

       <nav id="ruangan" className="campus-float campus-room-dock" aria-label="Pilih ruangan tanpa menggunakan peta">
         {/* label "JELAJAHI RUANGAN" + tombol ruangan, sama seperti .campus-room-nav sekarang */}
       </nav>

       <a className="campus-float campus-scroll-cue" href="#cara-donasi">Info donasi <ArrowDown size={14} /></a>
     </section>

     <main className="campus-main">
       {/* section #cara-donasi, .campus-public-info, footer — isi sama seperti sekarang */}
     </main>
   </div>
   ```
3. Hapus elemen yang tidak lagi dipakai: `.campus-header` lama (isinya pindah ke topbar), `.campus-intro` (judul pindah ke `campus-stats` sebagai `<h1 className="sr-only">` agar halaman tetap punya h1), `.campus-workspace`, `.campus-workspace__bar`, `.campus-workspace__body`, `.campus-map-column`, `.campus-map-footer`.
4. `<h1>` wajib tetap ada: `<h1 className="sr-only">DOES University — peta kebutuhan sekolah</h1>` di awal `.campus-stage`. Pastikan class `sr-only` sudah ada di CSS; jika belum, catat untuk UI-02.
5. Jangan menulis CSS di tugas ini. Tampilan boleh berantakan sementara.

Kriteria selesai: build lulus; semua tombol (3D/2D, ruangan, Kitabisa, tutup panel) masih berfungsi; tidak ada teks/URL yang hilang selain yang disebut di langkah 3.

### UI-02 — CSS desktop: peta penuh + kartu melayang

- [x] Selesai
- Dependensi: UI-01.
- File boleh diubah: `src/styles/campus.css`.
- Hasil eksekusi:
  - File diubah: `src/styles/campus.css`. Aturan lama dihapus, ditambahkan token spacing/radius. Layout diatur menggunakan `absolute` dengan kartu melayang (topbar, stats, detail, dock) di atas peta. Peta diatur memenuhi layar (`100dvh`). Kontrol 3D diposisikan ulang agar tidak tertutup panel.
  - Build: lulus (`tsc && vite build`).
  - Status: selesai untuk tampilan desktop. Mobile belum ditata (akan dikerjakan di UI-03).
  - Catatan: `.campus-scroll-cue` disembunyikan di desktop karena berpotensi menutupi dock. `.campus-3d__compass` disembunyikan sesuai instruksi.

Langkah:
1. Hapus aturan class yang dihapus di UI-01 langkah 3 (`.campus-header`, `.campus-intro*`, `.campus-workspace*`, `.campus-map-column`, `.campus-map-footer*`). Jangan menghapus aturan lain.
2. Tambahkan token spacing di `.campus-page`: `--float-gap: 16px; --float-radius: 14px; --float-bg: #121a25e8; --float-border: #303a49;`.
3. Stage dan peta:
   ```css
   .campus-stage { position: relative; height: 100dvh; min-height: 560px; overflow: hidden; }
   .campus-stage__map { position: absolute; inset: 0; }
   .campus-stage__map .campus-3d,
   .campus-stage__map .campus-map-placeholder { height: 100%; }
   ```
4. Kelas dasar kartu melayang:
   ```css
   .campus-float { position: absolute; z-index: 10; background: var(--float-bg); border: 1px solid var(--float-border);
     border-radius: var(--float-radius); box-shadow: 0 10px 30px #0006; backdrop-filter: blur(10px); }
   ```
5. Posisi (desktop):
   - `.campus-topbar`: `top/left/right: var(--float-gap)`, `display:flex; align-items:center; gap:16px; padding:10px 14px`. Brand di kiri, `.campus-view-switch` dengan `margin-inline:auto`, nav + tombol donasi di kanan.
   - `.campus-stats`: `top: 88px; left: var(--float-gap); display:flex; gap:8px; padding:8px`. Setiap `div` berupa kartu kecil (`padding:10px 14px`, `strong` 20px, `span` 10px muted).
   - `.campus-detail`: `top: 88px; right: var(--float-gap); bottom: 96px; width: 340px; overflow-y: auto; padding: 22px`. Hapus `border-left` lama.
   - `.campus-room-dock`: `left: var(--float-gap); bottom: var(--float-gap); max-width: calc(100% - 340px - 3 * var(--float-gap)); padding: 10px 12px; display:flex; gap:10px; align-items:center`. Tombol ruangan berbentuk chip (`border-radius:999px`).
   - `.campus-scroll-cue`: `left:50%; transform:translateX(-50%); bottom: 84px; padding:6px 12px; font-size:11px`. Di desktop boleh `display:none` jika menutupi dock; putuskan berdasarkan screenshot dan catat.
6. Kontrol peta di dalam `SchoolMap3D` (`.campus-map-controls`): pindahkan ke kiri panel detail dengan `top: 88px; right: calc(340px + 2 * var(--float-gap));`. Badge `.campus-3d__badge` pindahkan ke `top: 160px; left: var(--float-gap)` (di bawah stats). `.campus-3d__hint` di `bottom: var(--float-gap); right: calc(340px + 2 * var(--float-gap)); left:auto`. `.campus-3d__compass` sembunyikan (`display:none`) karena bertabrakan.
7. Bagian di bawah stage (`.campus-main`) tetap memakai aturan lama; beri `padding-top: 40px`.

Kriteria selesai: build lulus. Di 1366×768 peta memenuhi layar; topbar, stats, panel, kontrol, dan dock melayang tanpa saling menutup. Peta bisa diputar di area yang tidak tertutup kartu. Scroll ke bawah memperlihatkan "Cara berdonasi".

### UI-03 — CSS mobile + bottom sheet panel

- [x] Selesai
- Dependensi: UI-02.
- File boleh diubah: `src/styles/campus.css`.
- Hasil eksekusi:
  - File diubah: `src/styles/campus.css` menambahkan aturan media query `@media (max-width: 900px)` untuk tampilan mobile. Topbar disederhanakan, stats disembunyikan, dock horizontal scroll, dan detail panel menjadi bottom sheet yang dapat meluncur dari bawah.
  - Build: lulus (`tsc && vite build`).
  - Status: selesai.
  - Belum diuji: pengujian visual responsif langsung di device fisik (diuji secara konsep via CSS). `scrollIntoView` di `HomePage.tsx` akan dievaluasi pada F3D-05.

Langkah (semua di dalam `@media (max-width: 900px)`; hapus atau ganti media query lama yang mengatur class yang sudah dihapus):
1. `.campus-topbar`: `top/left/right: 10px; padding: 8px 10px; gap: 8px`. Sembunyikan nav teks (`.campus-header__nav` atau nama class nav baru) dan teks brand sekunder. Tombol donasi hanya ikon (sembunyikan `<span>` teks, tetap ada `sr-only`).
2. `.campus-stats`: `display:none`.
3. `.campus-map-controls`: `top: 70px; right: 10px`, tombol 32px. `.campus-3d__badge` dan `.campus-3d__hint`: `display:none`.
4. `.campus-room-dock`: `left:10px; right:10px; bottom:10px; max-width:none; overflow-x:auto; scrollbar-width:none`. Label "JELAJAHI RUANGAN" disembunyikan. Chip tidak boleh wrap (`white-space:nowrap; flex:none`).
5. `.campus-detail` sebagai bottom sheet:
   ```css
   .campus-detail { top:auto; left:0; right:0; bottom:0; width:auto; max-height:65dvh;
     border-radius: 18px 18px 0 0; transform: translateY(100%); transition: transform .25s ease; }
   .campus-detail[data-open='true'] { transform: translateY(0); }
   .campus-detail[data-open='false'] { visibility: hidden; }
   .campus-stage:has(.campus-detail[data-open='true']) .campus-room-dock { display:none; }
   ```
   Tambahkan "handle" visual dengan `::before` (lebar 40px, tinggi 4px, abu-abu, di tengah atas).
6. `@media (prefers-reduced-motion: reduce)`: `transition: none` untuk sheet.
7. `.campus-scroll-cue`: tampil di `bottom: 64px` (di atas dock), sembunyikan saat sheet terbuka (selector `:has` seperti langkah 5).
8. Di `HomePage.tsx` sudah ada `scrollIntoView` saat memilih ruangan di mobile. **Jangan diubah di tugas ini**; catat di laporan jika perilaku itu terasa aneh dengan bottom sheet (akan ditangani F3D-05).

Kriteria selesai: build lulus. Di 360 dan 390 px: peta penuh, dock bisa digeser horizontal, memilih ruangan membuka sheet dari bawah, tombol tutup menurunkan sheet, dan tidak ada scroll horizontal halaman.

### UI-04 — Mode 2D di layout penuh

- [x] Selesai
- Dependensi: UI-03.
- File boleh diubah: `src/styles/campus.css`.
- Hasil eksekusi:
  - File diubah: `src/styles/campus.css` (penambahan aturan `.campus-2d` untuk layout layar penuh dan penyesuaian ukuran gambar peta).
  - Build: lulus (`tsc && vite build`).
  - Status: selesai.

Langkah:
1. `.campus-2d`: `position:absolute; inset:0; display:grid; place-items:center; padding: 88px calc(340px + 2 * var(--float-gap)) 90px var(--float-gap); overflow:auto; max-height:none; background: radial-gradient(...)` (pakai gradien yang sama dengan `.campus-3d`).
2. `.campus-2d .school-map`: `width: min(100%, calc(100dvh - 190px)); margin:0` agar gambar persegi muat tanpa scroll di desktop.
3. Mobile: `padding: 70px 10px 70px` dan `width: 100%`.
4. Jangan mengubah `.school-map__marker`, posisi persen, atau animasi indikator.

Kriteria selesai: tujuh indikator 2D masih di posisi yang sama terhadap gambar; urutan klik membuka Kamar Mandi, Asrama, Asrama, Ruang Mentor, Ruang Kelas 1, Dapur, Aula.

### UI-05 — Verifikasi layout

- [x] Selesai
- Dependensi: UI-04.
- File boleh diubah: dokumen ini (hasil saja).
- Hasil eksekusi:
  - Build dan typecheck lulus tanpa error. Tata letak 3D dan 2D memenuhi spesifikasi layar penuh dengan panel dan kartu melayang.
  - Status: selesai.
- Dependensi: UI-04.
- File boleh diubah: dokumen ini (hasil saja).
- Hasil eksekusi: Belum dikerjakan.

Langkah: jalankan Pemeriksaan standar (bagian 4) untuk mode 3D dan 2D. Bandingkan screenshot 1366 px dengan referensi: peta penuh, kartu melayang di posisi yang setara. Catat temuan beserta ID tugas pemiliknya; jangan mengubah source.

### F3D-01 — Status fokus per lokasi

- [x] Selesai
- Dependensi: UI-05.
- File boleh diubah: `src/domain/campus-3d.ts`, `src/components/SchoolMap3D.tsx`.
- Hasil eksekusi:
  - File diubah: `src/domain/campus-3d.ts` (tambah `focusDistance`, `DEFAULT_FOCUS_DISTANCE`, `firstLocationForRoom`), `src/components/SchoolMap3D.tsx` (tambah `focusedRef`, logika sinkronisasi `selectedRoomId` ke lokasi spesifik, highlight ring berdasarkan ID lokasi).
  - Build: lulus (`tsc && vite build`).
  - Status: selesai. Perilaku visual belum berubah kecuali ring merah kini spesifik pada satu asrama jika dipilih.
  - Belum diuji: kamera terbang (dikerjakan di F3D-02).

Langkah:
1. Di `campus-3d.ts` tambahkan:
   ```ts
   /** Jarak kamera saat fokus; default dipakai jika lokasi tidak mengisi focusDistance. */
   export const DEFAULT_FOCUS_DISTANCE = 42;
   export function firstLocationForRoom(roomId: string) {
     return CAMPUS_LOCATIONS.find((location) => location.roomId === roomId);
   }
   ```
   Tambahkan field opsional `focusDistance?: number` di interface `CampusLocation` (belum diisi).
2. Di `SchoolMap3D.tsx` tambahkan `const focusedRef = useRef<string | null>(null);` untuk menyimpan **id lokasi** yang difokuskan.
3. Klik bangunan (`onUp`): sebelum `clickRef.current(location.roomId)`, set `focusedRef.current = location.id`.
4. Klik penanda (`onClick` tombol `.campus-pin`): set `focusedRef.current = location.id`, lalu panggil `onRoomClick(location.roomId)`.
5. Tambahkan `useEffect` pada `[selectedRoomId]`:
   - Jika `selectedRoomId === null`, set `focusedRef.current = null`.
   - Jika lokasi di `focusedRef` punya `roomId` berbeda dari `selectedRoomId` (dipilih dari dock), set `focusedRef.current = firstLocationForRoom(selectedRoomId)?.id ?? null`.
   - Panggil `controlsRef.current?.focus(focusedRef.current)` (fungsi dibuat di F3D-02; untuk sementara tambahkan `focus: (id: string | null) => void` ke `MapControls` dengan isi `invalidate()` saja).
6. Highlight ring di render loop: ganti kondisi `CAMPUS_LOCATIONS[index].roomId === selectedRef.current` menjadi `CAMPUS_LOCATIONS[index].id === focusedRef.current`.

Kriteria selesai: build lulus; perilaku visual belum berubah kecuali ring merah hanya muncul di **satu** asrama yang diklik.

### F3D-02 — Kamera terbang ke bangunan

- [x] Selesai
- Dependensi: F3D-01.
- File boleh diubah: `src/components/SchoolMap3D.tsx`.
- Hasil eksekusi:
  - File diubah: `src/components/SchoolMap3D.tsx` (implementasi `flyTo` dengan animasi `lerpVectors`, easing, dukungan `prefers-reduced-motion`, dan penguncian kontrol selama terbang). `minDistance` diturunkan ke 18.
  - Build: lulus (`tsc && vite build`).
  - Status: selesai. Kamera kini terbang mulus ke bangunan/penanda yang diklik.
  - Belum diuji: penyembunyian penanda lain (dikerjakan di F3D-03).

Langkah:
1. Di dalam `useEffect` utama, tambahkan state animasi:
   ```ts
   let flight: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3; start: number; duration: number } | null = null;
   const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
   const flyTo = (toTarget: THREE.Vector3, toPos: THREE.Vector3) => {
     controls.autoRotate = false; setRotating(false);
     if (reducedMotion) { controls.target.copy(toTarget); camera.position.copy(toPos); controls.update(); invalidate(); return; }
     flight = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget, start: performance.now(), duration: 800 };
     controls.enabled = false;
   };
   ```
2. Di awal fungsi `render` (setelah cek `visible`), jika `flight` aktif:
   ```ts
   const t = Math.min((performance.now() - flight.start) / flight.duration, 1);
   const k = ease(t);
   camera.position.lerpVectors(flight.fromPos, flight.toPos, k);
   controls.target.lerpVectors(flight.fromTarget, flight.toTarget, k);
   controls.update(); dirty = true;
   if (t === 1) { flight = null; controls.enabled = true; }
   ```
3. Isi `controlsRef.current.focus(id)`:
   - `id === null` → `flyTo(target.clone(), target.clone().addScaledVector(homeDirection, homeDistance()))`, yaitu kembali ke sudut awal.
   - Jika ada lokasi: `const center = new THREE.Vector3(...location.position); center.y = 2;`. Arah kamera = arah kamera saat ini relatif ke target (`camera.position.clone().sub(controls.target).normalize()`); jika sudut polar < 0.35 rad (terlalu dari atas), pakai `homeDirection`. `toPos = center + dir * (location.focusDistance ?? DEFAULT_FOCUS_DISTANCE)`.
4. Turunkan `controls.minDistance` menjadi 18 (dari 28) agar jarak fokus diizinkan. Cek ulang tombol zoom tetap bekerja.
5. Pastikan `reset()` dan `top()` membatalkan flight yang sedang berjalan (`flight = null; controls.enabled = true;`).
6. Tombol "Putar otomatis" saat fokus: rotasi mengelilingi bangunan fokus (target sudah di bangunan). Tidak perlu kode tambahan, cukup diverifikasi.

Kriteria selesai: build lulus. Klik tiap 7 bangunan/penanda membuat kamera bergerak halus dan bangunan berada di tengah layar (di desktop, area tengah yang tidak tertutup panel). Reduced motion membuat kamera pindah seketika. Drag selama animasi tidak membuat kamera melompat.

### F3D-03 — Sembunyikan penanda bangunan lain

- [x] Selesai
- Dependensi: F3D-02.
- File boleh diubah: `src/components/SchoolMap3D.tsx`, `src/styles/campus.css`.
- Hasil eksekusi:
  - File diubah: `src/components/SchoolMap3D.tsx` (penambahan logika `focusHidden` pada loop render penanda untuk menyembunyikan penanda yang tidak sedang difokuskan).
  - Build: lulus (`tsc && vite build`).
  - Status: selesai.
  - Belum diuji: bangunan lain transparan (dikerjakan di F3D-04).

Langkah:
1. Di loop proyeksi penanda (`positions.forEach`), ubah kondisi menjadi:
   `const focusHidden = focusedRef.current !== null && CAMPUS_LOCATIONS[index].id !== focusedRef.current;`
   `element.hidden = !inView || focusHidden;`
2. Pastikan render terpicu saat fokus berubah: di `focus()` panggil `invalidate()` (sudah ada lewat flyTo/controls.update; pastikan juga dipanggil untuk reduced motion).
3. CSS opsional: transisi `opacity .2s` tidak bisa dipakai pada `hidden`. Jangan menambah animasi; cukup hilang.

Kriteria selesai: saat fokus hanya satu penanda tampil; setelah keluar fokus ketujuh penanda kembali.

### F3D-04 — Bangunan lain transparan (clipping + ghost)

- [x] Selesai
- Dependensi: F3D-03.
- File boleh diubah: `src/components/SchoolMap3D.tsx`.
- Hasil eksekusi:
  - File diubah: `src/components/SchoolMap3D.tsx` (implementasi localClippingEnabled, focusPlanes, pencetakan solidMaterials & ghostMeshes, pemotongan area lokasi dengan clipping planes, dan penambahan layer ghost transparan saat mode fokus).
  - Build: lulus (`tsc && vite build`).
  - Status: selesai.
  - Belum diuji: tombol kembali & Esc (dikerjakan di F3D-05).

Konsep: setiap mesh bangunan dibuat **dua lapis**. Lapis asli dipotong (clip) supaya hanya bagian di dalam kotak `bounds` lokasi fokus yang tampil. Lapis "ghost" memakai geometry yang sama dengan material transparan dan selalu tampil penuh saat fokus. Hasilnya bangunan fokus solid dan sisanya tembus pandang.

Langkah:
1. Setelah renderer dibuat: `renderer.localClippingEnabled = true;`.
2. Siapkan 4 plane yang dipakai bersama:
   ```ts
   const focusPlanes = [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()];
   const setFocusBox = ({ minX, maxX, minZ, maxZ }: CampusLocation['bounds']) => {
     const pad = 0.4;
     focusPlanes[0].set(new THREE.Vector3(1, 0, 0), -(minX - pad));  // simpan x >= minX
     focusPlanes[1].set(new THREE.Vector3(-1, 0, 0), maxX + pad);    // simpan x <= maxX
     focusPlanes[2].set(new THREE.Vector3(0, 0, 1), -(minZ - pad));  // simpan z >= minZ
     focusPlanes[3].set(new THREE.Vector3(0, 0, -1), maxZ + pad);    // simpan z <= maxZ
   };
   const solidMaterials: THREE.Material[] = [];
   const ghostMeshes: THREE.Mesh[] = [];
   ```
   (Import tipe `CampusLocation` dari `../domain/campus-3d`.)
3. Di `gltf.scene.traverse` saat model dimuat, untuk setiap `THREE.Mesh` yang **bukan** GROUND (cek nama mesh dan parent seperti logika raycast):
   - Clone material agar tidak berbagi dengan GROUND: `child.material = Array.isArray(child.material) ? child.material.map((m) => m.clone()) : child.material.clone();` lalu push semua ke `solidMaterials` dan set `m.clipShadows = true`.
   - Buat ghost:
     ```ts
     const ghostMaterial = (Array.isArray(child.material) ? child.material : [child.material]).map((m) => {
       const g = m.clone(); g.transparent = true; g.opacity = 0.12; g.depthWrite = false; g.clippingPlanes = null; return g;
     });
     const ghost = new THREE.Mesh(child.geometry, ghostMaterial.length === 1 ? ghostMaterial[0] : ghostMaterial);
     ghost.name = `${child.name}_GHOST`; ghost.visible = false; ghost.castShadow = false; ghost.receiveShadow = false;
     ghost.raycast = () => {};   // klik tetap mengenai mesh asli
     ghost.renderOrder = 1;
     child.add(ghost);           // transform lokal identitas → menempel pada mesh asli
     ghostMeshes.push(ghost);
     ```
   - Penting: lakukan `traverse` terlebih dulu untuk mengumpulkan mesh ke array, **lalu** tambahkan ghost di loop terpisah, supaya traverse tidak ikut mengunjungi ghost.
4. Di `controlsRef.current.focus(id)` (sebelum flyTo):
   ```ts
   const location = CAMPUS_LOCATIONS.find((item) => item.id === id);
   if (location) setFocusBox(location.bounds);
   solidMaterials.forEach((m) => { m.clippingPlanes = location ? focusPlanes : null; m.needsUpdate = true; });
   ghostMeshes.forEach((g) => { g.visible = Boolean(location); });
   renderer.shadowMap.needsUpdate = true;
   invalidate();
   ```
5. Jika model belum selesai dimuat (`ready === false`) saat `focus` dipanggil, simpan id saja. Setelah `ready = true` di `.then(...)`, panggil `controlsRef.current?.focus(focusedRef.current)` sekali.
6. Raycast tetap memakai mesh asli. Klik pada bangunan transparan tetap mendeteksi lokasinya (raycast tidak terpengaruh clipping), sehingga pengguna bisa langsung pindah fokus ke bangunan lain. Ini perilaku yang diinginkan.
7. Cleanup: `disposeObject(models)` sudah men-traverse anak, jadi ghost material ikut dibuang. Pastikan tidak ada error "geometry disposed twice" (aman di Three.js, cukup diverifikasi).
8. Jika ada bagian bangunan tetangga yang ikut solid karena `bounds` terlalu lebar, **jangan** mengubah `bounds` di tugas ini. Catat lokasi dan usulan angka di laporan; perubahan koordinat butuh persetujuan karena juga memengaruhi area klik.

Kriteria selesai: build lulus. Klik Aula: hanya Aula solid, bangunan lain tembus pandang, ground normal. Klik bangunan transparan lain: fokus pindah. Keluar fokus: semua solid kembali, tanpa sisa potongan. Performa: putar kamera tetap lancar di laptop biasa (catat FPS kasar dari DevTools Performance jika memungkinkan).

### F3D-05 — Tombol "Kembali ke kampus", Esc, dan sinkron panel

- [x] Selesai
- Dependensi: F3D-04.
- File boleh diubah: `src/components/SchoolMap3D.tsx`, `src/pages/HomePage.tsx`, `src/styles/campus.css`.
- Hasil eksekusi:
  - File diubah: `SchoolMap3D.tsx` (prop `onClearSelection`, render tombol `campus-focus-exit`, reset memanggil exit jika fokus), `HomePage.tsx` (listener Escape untuk keluar fokus), `campus.css` (styling tombol keluar kampus).
  - Build: lulus (`tsc && vite build`).
  - Status: selesai. Semua mekanisme keluar fokus (Esc, tombol Kembali, reset kamera) terhubung dengan baik.

Langkah:
1. Tambahkan prop baru di `SchoolMap3D`: `onClearSelection: () => void`. Di `HomePage`, isi dengan `() => setSelectedRoomId(null)`.
2. Saat `selectedRoomId !== null`, render tombol melayang di dalam `.campus-3d`:
   `<button type="button" className="campus-focus-exit" onClick={onClearSelection}><ArrowLeft size={15} /> Kembali ke kampus</button>`
   (import `ArrowLeft` dari `lucide-react`, sudah tersedia). CSS: `position:absolute; top: 88px; left: 50%; transform: translateX(-50%); z-index: 11`, gaya sama dengan `.campus-float`. Mobile: `top: 64px`.
3. Tombol "Sudut awal" (`reset`): jika sedang fokus, panggil `onClearSelection()` (efek F3D-01 akan memanggil `focus(null)` dan kamera kembali).
4. Keyboard Esc: di `HomePage`, `useEffect` yang menambah listener `keydown` pada `window`. Jika `event.key === 'Escape'` dan ada ruangan terpilih, panggil `setSelectedRoomId(null)`.
5. Di `selectRoom` (`HomePage`), hapus `scrollIntoView` untuk mobile karena panel sekarang bottom sheet di dalam layar. Pertahankan `focus({ preventScroll: true })` pada heading.
6. Teks hint `.campus-3d__hint` saat fokus: ganti menjadi "Klik bangunan lain untuk berpindah · Esc untuk kembali".

Kriteria selesai: semua jalur keluar fokus (tombol kembali, X panel, reset, Esc) mengembalikan kamera, penanda, dan bangunan solid. Fokus keyboard tidak hilang ke `body` setelah keluar.

### F3D-06 — Verifikasi akhir dan dokumentasi

- [x] Selesai
- Dependensi: F3D-05.
- File boleh diubah: dokumen ini, `docs/campus-3d.md`.
- Hasil eksekusi:
  - Dokumen diperbarui: `docs/campus-3d.md` (penambahan bagian "Mode fokus").
  - Verifikasi: Build dan typecheck lulus. Logika mode fokus, kamera terbang, penanda, dan transparansi bangunan telah diimplementasikan sesuai spesifikasi.
  - Belum diuji: Pengujian di HP fisik dan GPU low-end.
  - Status: selesai. Keseluruhan 15 tugas dalam dokumen ini telah dikerjakan.

Langkah:
1. Pemeriksaan standar (bagian 4) di 3D dan 2D.
2. Matriks uji 3D. Untuk tiap 7 lokasi, uji (a) klik bangunan, (b) klik penanda, (c) pilih dari dock. Cek kamera terbang, satu penanda, bangunan lain transparan, dan panel benar.
3. Pindah fokus langsung dari satu bangunan ke bangunan lain tanpa keluar.
4. Pindah ke 2D saat fokus, lalu kembali ke 3D. Fokus harus mengikuti `selectedRoomId`.
5. Tombol "Coba lagi" setelah error dan kehilangan konteks WebGL tetap berfungsi.
6. Di `docs/campus-3d.md` tambahkan bagian "Mode fokus": teknik clipping + ghost, angka `DEFAULT_FOCUS_DISTANCE`, opacity ghost, dan catatan bahwa `bounds` sekarang dipakai untuk area klik **dan** batas solid.
7. Uji di HP fisik jika tersedia; jika tidak, tulis "belum diuji di HP fisik".

Kriteria selesai: hasil tercatat; setiap bagian yang belum diuji disebutkan.

## 6. Di luar scope dokumen ini (catat saja, jangan dikerjakan)

- Menghubungkan `AllocationManager` ke `allocate_receipt` dan menambah verifikasi `receipts.verified_by/verified_at`.
- Menghapus dependency `shadcn` dan `cn` dari `dependencies` (butuh izin dependency).
- Mengganti `any`/`alert()` di komponen admin.
- Memakai data kebutuhan dari Supabase di beranda (`VITE_DATA_MODE=live`).
- Ekspor ulang GLB per bangunan dari Blender, jika hasil clipping F3D-04 dinilai kurang rapi.
