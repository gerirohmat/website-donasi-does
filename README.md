# Donasi Sekolah — DOES University

Status: spesifikasi disetujui untuk persiapan prototype. Belum ada kode aplikasi dan belum ada izin mengaktifkan donasi sungguhan.

README ini adalah sumber kebenaran tunggal proyek. Developer dan AI agent WAJIB membacanya sebelum mengubah kode. Jika instruksi chat bertentangan dengan dokumen ini, berhenti dan tanyakan keputusan pemilik proyek. Jangan mengubah scope atau mengisi keputusan yang belum ditentukan dengan asumsi. Setelah keputusan diberikan, perbarui bagian yang terkait sebelum implementasi.

## 1. Overview

**Nama proyek:** Donasi Sekolah. **Sekolah:** DOES University. **Cakupan:** satu sekolah, website publik berbahasa Indonesia, mengutamakan handphone dan tetap nyaman di desktop.

Website membantu calon donatur memahami kebutuhan sekolah berdasarkan lokasi. Pengguna melihat denah ilustrasi 2D, memilih ruangan, membaca foto dan rincian kebutuhannya, lalu memilih donasi untuk satu kebutuhan atau untuk ruangan secara umum. Daftar kebutuhan menjadi alternatif navigasi denah.

Pengurus sekolah menggunakan dashboard untuk mengelola kebutuhan, memverifikasi penerimaan donasi secara manual, dan memperbarui progres dana. Prototype menggunakan data contoh dan denah sementara. Tujuan akhirnya menerima donasi sungguhan melalui kanal sekolah yang sudah ada, setelah pengujian dan persetujuan peluncuran.

### Keputusan tetap dan keputusan tertunda

| Topik | Keputusan |
| --- | --- |
| Pembayaran awal | Manual; tidak ada integrasi payment gateway atau Midtrans |
| Denah awal | SVG sementara; diganti dengan SVG sekolah yang diberikan pemilik |
| Kanal nyata | Rekening/QRIS sekolah dan tautan campaign; detail layanan dan instruksi belum diberikan |
| Hosting | Belum ditentukan; harus diputuskan sebelum deployment |
| Persetujuan konten | Editor dan approver; aturan boleh/tidaknya menyetujui perubahan sendiri masih perlu konfirmasi |
| Donasi nyata | Tidak boleh diaktifkan hanya karena prototype selesai |

Keputusan tertunda hanya menghentikan tugas yang bergantung padanya. Tugas independen yang sudah mendapat persetujuan boleh dikerjakan.

## 2. Goals & Non-Goals

### Goals

- Menjelaskan kebutuhan enam jenis area: ruang kelas, ruang mentor, asrama, kamar mandi, pantry/dapur, dan aula.
- Menghubungkan area SVG dengan data ruangan menggunakan ID stabil.
- Menyediakan navigasi denah dan daftar kebutuhan.
- Menampilkan panel dari bawah berisi foto, nama, deskripsi, kebutuhan, rincian biaya, target, dan dana terkumpul.
- Memungkinkan pilihan donasi ke kebutuhan tertentu atau ruangan umum tanpa akun donatur.
- Mendukung nominal cepat Rp25.000, Rp50.000, Rp100.000 dan nominal bebas rupiah bulat positif.
- Menyediakan instruksi pembayaran manual dan pencatatan penerimaan yang diverifikasi pengurus.
- Menghitung progres dari dana bersih yang sudah diverifikasi, bukan nominal rencana atau klik tautan.
- Menutup penerimaan permintaan donasi baru untuk target yang sudah terpenuhi.
- Mendukung admin pengurus berjumlah sekitar satu sampai tiga orang, persetujuan publikasi, serta catatan perubahan dana.
- Memberi tahu publik tentang pemindahan dana dan menyediakan tautan Instagram sekolah.
- Membagi pekerjaan menjadi tugas kecil yang bisa diuji junior developer atau AI agent dengan kemampuan terbatas.

### Non-Goals versi awal

- Akun donatur, donasi rutin, map 3D, notifikasi WhatsApp/email, dan banyak sekolah.
- Integrasi Midtrans/payment gateway, sinkronisasi bank, pembacaan QRIS otomatis, dan sinkronisasi campaign otomatis.
- Nama donatur di halaman publik.
- Laporan pengerjaan lengkap, galeri sebelum/sesudah, atau sistem akuntansi penuh.
- Editor visual denah di dashboard, aplikasi native, dan fitur sosial.
- Deployment, layanan berbayar, atau penerimaan dana nyata tanpa persetujuan.

## 3. Tech Stack

| Komponen | Pilihan | Tujuan |
| --- | --- | --- |
| Bahasa | TypeScript | Satu bahasa untuk tampilan dan fungsi server; membantu mendeteksi kesalahan data |
| UI | React | Memecah halaman menjadi komponen kecil |
| Build | Vite | Menjalankan dan membangun frontend |
| Styling | CSS biasa | Mengurangi dependency dan memudahkan penelusuran aturan tampilan |
| Database | Supabase PostgreSQL | Menyimpan ruangan, kebutuhan, donasi, dan catatan audit |
| Login admin | Supabase Auth | Login pengurus; tidak ada pendaftaran admin publik |
| Foto | Supabase Storage | Menyimpan foto ruangan dengan aturan akses |
| Operasi sensitif | Supabase Edge Functions / fungsi database terkontrol | Verifikasi, alokasi, publikasi, dan perubahan dana di server |
| Kualitas kode | TypeScript, ESLint, Prettier | Pemeriksaan tipe, linting, dan format |
| Unit test | Vitest, rencana dependency yang wajib dikonfirmasi sebelum instalasi | Menguji perhitungan dan aturan penting |
| Hosting | Belum ditentukan | Konfirmasi layanan dan kesesuaian paket gratis sebelum deployment |

Gunakan paket gratis terlebih dahulu. Gratis bukan berarti kapasitas tanpa batas. Jangan menambahkan layanan berbayar tanpa persetujuan. Versi Node, package manager, serta versi dependency dipilih dan dicatat saat persiapan lingkungan setelah persetujuan; jangan memakai versi runtime yang sudah tidak didukung.

Rujukan paket Supabase: https://supabase.com/pricing. Batas paket dan ketentuan hosting harus diperiksa kembali sebelum deployment.

## 4. Struktur Folder & Arsitektur

Struktur berikut adalah rancangan, bukan folder yang sudah dibuat:

```text
README.md
public/
  maps/                    # SVG denah sementara/asli
  images/                  # Gambar lokal prototype
src/
  app/                     # Entry aplikasi dan navigasi
  pages/                   # Halaman publik, donasi, dan admin
  components/              # Tombol, panel bawah, input, pesan status
  features/
    school-map/            # Pemilihan area SVG
    rooms/                 # Detail dan daftar ruangan
    needs/                 # Detail kebutuhan dan rincian biaya
    donations/             # Form, instruksi, status donasi
    admin/                 # Pengelolaan dan persetujuan
  services/                # Akses data; mock dan Supabase
  domain/                  # Aturan uang, target, alokasi, status
  types/                   # Tipe data bersama
  fixtures/                # Data contoh, tanpa rekening nyata
  styles/                  # Warna, layout, responsivitas
  tests/                   # Pengujian aturan penting
supabase/
  migrations/              # SQL berurutan, dikonfirmasi sebelum dijalankan
  functions/               # Operasi server yang memerlukan validasi
docs/
  decisions.md             # Bukti keputusan; README tetap acuan utama
  manual-test.md           # Langkah pemeriksaan dan hasil
  tasks.md                 # Checklist tugas sesuai roadmap
```

Pola: layered architecture sederhana. Komponen UI memanggil service; service mengakses mock atau Supabase; aturan bisnis berada di domain dan divalidasi ulang di server untuk operasi sensitif. UI tidak boleh langsung memutuskan bahwa pembayaran sudah diterima.

Prototype memakai service mock dengan bentuk data yang sama seperti kontrak service nyata. Data mock dan data nyata tidak boleh tercampur. Jangan membuat abstraksi umum yang belum diperlukan.

## 5. Fitur & Requirement

### A. Beranda dan denah — wajib prototype

- **Input:** SVG, daftar ruangan, ID area yang dipilih.
- **Proses:** hubungkan setiap area dengan `room.id`; tampilkan nama dan warna pembeda, sediakan daftar alternatif.
- **Output:** ketukan/klik membuka panel ruangan yang sesuai.
- **Kriteria:** enam jenis area tersedia pada denah sementara; area bisa dipilih dengan sentuhan dan keyboard; warna bukan satu-satunya penanda; ID tidak dikenal tidak menyebabkan crash.
- SVG adalah ilustrasi 2D dengan overlay area, bukan peta geografis. SVG dianggap aset terkontrol, bukan HTML yang diunggah sembarang pengguna.

### B. Panel ruangan — wajib prototype

- **Input:** ID ruangan.
- **Proses:** ambil konten yang dipublikasikan dan hitung progres dari alokasi dana terverifikasi.
- **Output:** panel dari bawah berisi foto, nama, deskripsi, daftar kebutuhan, rincian biaya, target, dana terkumpul, tombol donasi umum, serta aksi memilih kebutuhan.
- **Kriteria:** dapat ditutup; fokus keyboard dikelola dan kembali ke pemicu; konten panjang dapat digulir; tersedia tampilan loading, kosong, dan gagal; target terpenuhi menonaktifkan aksi donasi baru.

### C. Daftar kebutuhan — wajib prototype

- **Input:** daftar ruangan dan kebutuhan yang dipublikasikan.
- **Proses:** tampilkan kebutuhan dikelompokkan berdasarkan ruangan.
- **Output:** pengguna membuka kebutuhan atau ruangan tanpa denah.
- **Kriteria:** nama ruangan, nama kebutuhan, target, dan progres terlihat. Filter kompleks dan pencarian lanjutan tidak wajib.

### D. Form donasi — wajib prototype; nyata pada fase manual

- **Input:** tujuan ruangan/kebutuhan, nominal cepat atau nominal bebas, pilihan anonim.
- Keputusan pemilik 3 Oktober 2026: ketika anonim tidak dicentang, nama donatur wajib diisi dan tidak boleh kosong setelah spasi awal/akhir dipangkas. Ketika anonim dicentang, nama tidak wajib dan disimpan sebagai `null`. Validasi dilakukan di UI dan server; nama hanya tersedia untuk pengurus berwenang, tidak dipublikasikan. Ini merupakan requirement yang belum diimplementasikan; tugasnya tercatat di `docs/tasks.md`.
- **Proses:** validasi nominal sebagai rupiah bulat positif dan cek tujuan masih menerima donasi.
- **Output:** ringkasan tujuan, nominal, dan instruksi langkah berikutnya.
- Tidak ada minimum buatan aplikasi selain nominal harus positif. Batas kanal pembayaran yang nyata harus dijelaskan setelah kanal diketahui.
- Nama donatur tidak dipublikasikan. Field identitas/bukti yang wajib untuk mencocokkan pembayaran manual harus ditentukan sebelum fase manual; jangan membuat data pribadi wajib tanpa persetujuan.
- Prototype menampilkan label **simulasi** secara jelas dan tidak menggunakan rekening/QRIS nyata.

### E. Pembayaran dan status manual — wajib sebelum donasi nyata

- **Input:** tujuan dan nominal, kanal sekolah yang disetujui, referensi pencatatan, serta informasi pencocokan yang telah disepakati.
- **Proses:** website menampilkan instruksi; pengurus memeriksa penerimaan di kanal asli; pengurus mencatat dana bruto, biaya aktual, dan referensi transaksi.
- **Output:** status menunggu verifikasi, terverifikasi, atau ditolak; progres hanya berubah setelah verifikasi.
- Tombol selesai, bukti gambar, atau kembali dari tautan campaign bukan bukti pembayaran berhasil.
- Pembayaran campaign tidak otomatis cocok dengan tujuan ruangan. Sebelum kanal ini diaktifkan, tentukan apakah transaksi individual dapat dicocokkan atau dana dicatat sebagai penerimaan agregat. Jangan menghitung keduanya karena akan menggandakan dana.
- Akses halaman status tanpa akun memerlukan mekanisme token aman yang ditetapkan sebelum implementasi, bukan ID berurutan yang dapat ditebak.
- Tidak ada refund otomatis. Permintaan terkait refund yang belum diatur harus dikonfirmasi kepada pemilik.

### F. Dashboard admin — wajib MVP

- **Input:** login pengurus; data ruangan, foto, kebutuhan, item biaya, instruksi kanal, penerimaan, dan alokasi.
- **Proses:** validasi, simpan draft, ajukan persetujuan, terbitkan setelah disetujui; verifikasi pembayaran dan alokasi melalui operasi server.
- **Output:** konten publik terbarui serta catatan audit.
- Semua perubahan konten publik perlu persetujuan. Aturan persetujuan oleh orang yang sama masih tertunda; jangan melewati proses ini saat hanya satu admin tersedia.
- Pengurus dapat mencatat penerimaan yang berasal dari luar website jika sumber, referensi, dan tujuan dapat dijelaskan.
- Dana terverifikasi tidak boleh dihapus atau diubah diam-diam; koreksi dibuat sebagai catatan penyesuaian yang dapat ditelusuri.
- Proses persetujuan konten dan verifikasi uang adalah operasi berbeda.

### G. Target dan pengalihan — wajib MVP

- **Input:** target kebutuhan, penerimaan bersih, dan alokasi admin.
- **Proses:** target ruangan = jumlah target kebutuhan aktif yang dipublikasikan; dana kebutuhan = alokasi bersih ke kebutuhan; dana ruangan = alokasi kebutuhan di ruangan + dana umum ruangan yang belum dialokasikan.
- **Output:** target terpenuhi menutup permintaan baru; dana berlebih/pembatalan dialihkan admin dan diberi pemberitahuan publik.
- Memindahkan dana umum ruangan ke kebutuhannya tidak boleh menaikkan total ruangan dua kali.
- Permintaan yang sudah dibuat dapat dibayar setelah target terpenuhi. Pengurus tetap mencatat penerimaan sebenarnya dan mengelola kelebihannya; jangan menolak pencatatan uang yang sudah diterima.
- Donasi untuk kebutuhan harus dialokasikan ke kebutuhan itu dahulu, kecuali ada pembatalan/kelebihan yang dicatat.
- Perubahan target, pembatalan, atau pemindahan yang memengaruhi angka publik harus memiliki alasan dan riwayat.

### H. Transparansi ringan — wajib MVP

- **Input:** progres terverifikasi, pemberitahuan pengalihan, URL Instagram yang diberikan sekolah.
- **Proses:** tampilkan angka agregat dan pemberitahuan tanpa data pribadi/referensi bank.
- **Output:** publik memahami dana terkumpul dan pengalihan.
- Laporan pengerjaan, galeri sebelum/sesudah, dan publikasi nama donatur ditunda.

## 6. Data Model / Skema Database

Model berikut adalah kontrak konseptual untuk migrasi; rincian mekanisme pencocokan manual harus diputuskan sebelum SQL final dibuat. ID memakai UUID; timestamp disimpan UTC dan ditampilkan dalam Asia/Jakarta. Semua nilai uang memakai integer rupiah, bukan floating point.

| Entitas | Field penting | Relasi/aturan |
| --- | --- | --- |
| `school_settings` | nama sekolah, deskripsi, Instagram, mode prototype/manual | Satu sekolah; tidak membangun multi-tenant |
| `admin_profiles` | user_id, nama, peran, aktif | Terhubung Supabase Auth; peran editor/approver |
| `rooms` | id, svg_area_id, jenis, nama, deskripsi, photo_path, publication_status, timestamps | Satu ruangan memiliki banyak kebutuhan; area SVG unik |
| `needs` | id, room_id, nama, deskripsi, lifecycle_status, publication_status, timestamps | Status kebutuhan aktif/dibatalkan; terpenuhi dihitung dari dana dan target |
| `cost_items` | id, need_id, label, quantity, unit_cost_rupiah | Target kebutuhan = jumlah quantity × unit_cost |
| `content_revisions` | id, entity_type, entity_id, proposed_payload, author_id, status, approver_id, alasan, timestamps | Menyimpan usulan; konten lama tetap publik sampai revisi disetujui |
| `payment_channels` | id, jenis, nama, instruksi/URL/QR, aktif, publication_status | Tidak mengandung API key; kanal nyata menunggu data pemilik |
| `donation_requests` | id, room_id, need_id nullable, intended_amount_rupiah, anonymous, channel_id, status, timestamps | Tujuan kebutuhan harus berada pada ruangan terpilih; belum dianggap penerimaan uang |
| `receipts` | id, request_id nullable, channel_id, external_reference, gross_rupiah, fee_rupiah, net_rupiah, verified_by, verified_at | net = gross − fee; satu penerimaan tidak boleh dihitung dua kali |
| `allocations` | id, receipt_id, room_id, need_id nullable, amount_rupiah, created_by, timestamps | Dana umum berada pada ruangan; jumlah alokasi tidak melampaui net penerimaan |
| `allocation_adjustments` | id, source_allocation_id, destination, amount_rupiah, reason, actor_id, timestamps | Transfer/koreksi terlacak; jangan menimpa sejarah penerimaan |
| `public_notices` | id, adjustment_id nullable, judul, isi, publication_status, timestamps | Pemberitahuan pengalihan yang disetujui |
| `audit_logs` | id, actor_id, action, entity_type, entity_id, metadata, created_at | Riwayat operasi sensitif; tidak memuat rahasia |

Relasi inti: sekolah → ruangan → kebutuhan → item biaya. Permintaan donasi → penerimaan terverifikasi → alokasi. Alokasi dan penyesuaian membentuk saldo; angka terkumpul tidak disimpan sebagai field yang bebas diedit.

Keunikan referensi transaksi harus mempertimbangkan kanal. Mekanisme koreksi, status permintaan, dan batas field privat ditetapkan dalam kontrak fase data sebelum migrasi. Catatan penyesuaian harus mempertahankan total dana sekolah; transfer tidak menciptakan penerimaan baru.

## 7. Batasan & Aturan Teknis

- Baca README sebelum perubahan kode. Jangan implementasikan fitur non-goal atau keputusan tertunda.
- Tidak ada dependency baru, perubahan database, penghapusan file, commit, deployment, atau layanan berbayar tanpa izin eksplisit.
- Jangan memakai framework UI tambahan, backend terpisah, atau payment gateway tanpa perubahan spesifikasi yang disetujui.
- Branding: hitam dan putih dengan aksen merah. Teks bahasa Indonesia; nama variabel/fungsi berbahasa Inggris agar konsisten dengan ekosistem kode.
- Komponen memakai PascalCase; fungsi/variabel camelCase; tabel/kolom database snake_case. Hindari `any` tanpa alasan tertulis.
- Pisahkan pemformatan uang, perhitungan saldo, dan tampilan. Semua aturan uang diperiksa di server.
- Supabase RLS wajib: publik hanya membaca konten disetujui dan agregat aman; data penerimaan, bukti, dan audit hanya untuk pengurus yang berwenang.
- Service-role key hanya di server; jangan masukkan ke frontend, repository, log, atau screenshot. File environment lokal tidak di-commit; sediakan contoh tanpa nilai rahasia.
- Operasi verifikasi/alokasi harus atomik dan aman terhadap pengulangan serta dua pengurus yang bekerja bersamaan.
- Form publik harus divalidasi server dan dilindungi dari penyalahgunaan; mekanisme spesifik dipilih sebelum kanal nyata diaktifkan.
- Gunakan viewport 360, 390, 768, dan 1366 px sebagai pemeriksaan awal. Tidak boleh ada scroll horizontal halaman yang tidak disengaja.
- Foto memiliki alt text; tombol berlabel; fokus terlihat; pesan error menjelaskan langkah perbaikan; warna saja tidak menentukan makna.
- SVG sementara tidak boleh menyiratkan lokasi asli sekolah. Jangan menggunakan data pribadi atau rekening nyata dalam fixtures.

## 8. Development Workflow

### Siklus setiap tugas kecil

1. Baca README dan identifikasi fase/tugas yang akan dikerjakan.
2. Periksa kondisi file dan perubahan pengguna; jangan menimpa pekerjaan yang tidak terkait.
3. Jelaskan tujuan, file yang diubah, dependency/migrasi jika ada, risiko, dan cara verifikasi.
4. Minta persetujuan dan tunggu jawaban. Izin berlaku untuk paket perubahan yang dijelaskan, bukan seluruh proyek.
5. Kerjakan hanya paket yang disetujui. Jika ada kebutuhan baru, berhenti pada bagian tersebut dan jelaskan alasannya.
6. Jalankan pemeriksaan yang relevan; laporkan hasil dan batas pemeriksaan.
7. Ajukan commit kecil dengan pesan dan isi yang jelas; commit hanya setelah disetujui.
8. Perbarui checklist tugas. Saat fase selesai, minta persetujuan sebelum lanjut.

Conventional Commits: `docs:`, `feat:`, `fix:`, `test:`, `chore:`. Satu commit berisi satu perubahan yang dapat dipahami dan ditinjau. Tidak ada push otomatis.

Konfirmasi terpisah wajib sebelum: instalasi dependency; penerapan migrasi; penghapusan file/data; perubahan scope; perubahan desain di luar paket disetujui; penggunaan layanan eksternal; commit/push; deployment; dan pengaktifan donasi nyata. Operasi membaca file untuk memahami proyek tidak mengubah proyek.

Jika chat bertentangan dengan README: tunjukkan bagian yang bertentangan, tanyakan mana yang berlaku, lalu perbarui README setelah keputusan. Jangan menganggap instruksi baru otomatis membatalkan aturan terdokumentasi.

## 9. Testing Strategy

### Pengujian

- **Manual UI:** denah, daftar, panel bawah, form, loading/error/empty state, keyboard, mobile dan desktop.
- **Unit:** jumlah item biaya; dana bruto/biaya/net; saldo ruangan/kebutuhan; transfer internal; validasi nominal; penutupan target.
- **Integrasi database:** izin publik/admin, publikasi revision, verifikasi idempotent, transaksi bersamaan, dan penyesuaian saldo.
- **Alur manual end-to-end:** permintaan → instruksi → verifikasi pengurus → alokasi → progres publik. Pembayaran sungguhan hanya diuji dengan prosedur dan izin yang disetujui.

Kasus penting: nilai nol/negatif/desimal ditolak; nominal cepat benar; request tidak menaikkan dana; verifikasi ulang tidak menggandakan saldo; biaya tidak melebihi bruto; transfer menjaga total; kebutuhan dibatalkan punya alasan; perubahan draft tidak bocor publik; pengguna tanpa izin tidak bisa membaca penerimaan atau mengubah dana.

### Definition of Done per fitur

1. Input, proses, output, dan kriteria fitur pada bagian 5 terpenuhi.
2. Scope sesuai tugas yang disetujui; keputusan tertunda tidak diisi sendiri.
3. Typecheck, lint, build, dan test relevan lulus setelah toolchain tersedia.
4. Keadaan loading, kosong, gagal, serta aksi ganda ditangani bila relevan.
5. Fitur tampilan diperiksa pada viewport yang ditetapkan dan dapat digunakan dengan keyboard.
6. Fitur data diuji dengan peran yang benar; rahasia/data privat tidak bocor.
7. Dokumen dan checklist sesuai hasil; hasil tes dan keterbatasan dilaporkan.
8. Pemilik menerima hasil sebelum lanjut fase. Kelulusan tes bukan izin deployment.

## 10. Roadmap Tahapan

Kerjakan satu fase sampai selesai dan disetujui sebelum fase berikutnya. Jangan melakukan implementasi fase lanjutan untuk menghindari keputusan yang belum dibuat.

### Fase 0 — Spesifikasi dan kontrak

- [x] Menulis README berdasarkan keputusan pemilik.
- [ ] Pemilik meninjau README, termasuk keputusan tertunda.
- [ ] Tetapkan aturan approver boleh/tidaknya menyetujui revisi sendiri sebelum implementasi admin.
- [ ] Buat checklist tugas berdasarkan dokumen ini setelah mendapat izin.

**Selesai:** scope diterima; setiap tugas berikutnya memiliki batas dan kriteria.

### Fase 1 — Fondasi prototype

1. Ajukan versi Node, package manager, dan daftar dependency beserta alasan.
2. Setelah izin, inisialisasi React/Vite/TypeScript, lint, format, dan script pemeriksaan.
3. Buat token warna hitam/putih/merah dan layout responsif dasar.
4. Buat tipe data, service mock, fixtures enam area, dan SVG sementara.

**Selesai:** aplikasi lokal berjalan; build dan pemeriksaan lulus; data simulasi diberi label; tidak ada koneksi pembayaran nyata.

### Fase 2 — Pengalaman publik prototype

1. Tampilkan SVG dan hubungkan satu area ke panel; uji sebelum menambah area lain.
2. Lengkapi enam area dan daftar alternatif.
3. Lengkapi panel ruangan, biaya, target, progres, dan pilihan kebutuhan.
4. Tambahkan form nominal cepat/bebas dan pilihan anonim.
5. Tambahkan instruksi simulasi, status simulasi, dan penutupan target.
6. Periksa mobile/desktop, keyboard, dan keadaan error.

**Selesai:** alur memilih ruangan sampai simulasi donasi dapat ditinjau tanpa pembayaran nyata.

### Fase 3 — Data dan admin

1. Selesaikan kontrak skema, aturan revision/approval, status, RLS, dan perhitungan saldo.
2. Ajukan penggunaan Supabase dan migrasi; jalankan hanya setelah persetujuan.
3. Buat login pengurus tanpa pendaftaran publik.
4. Buat pengelolaan ruangan, foto, kebutuhan, dan item biaya satu modul setiap tugas.
5. Buat draft → pengajuan → persetujuan → publikasi.
6. Buat penerimaan, alokasi, audit, dan penyesuaian; uji izin serta konsistensi.

**Selesai:** pengurus dapat mengelola konten; publik melihat konten disetujui; model dana teruji dengan data uji.

### Fase 4 — Jalur donasi manual

1. Minta nama layanan dan instruksi rekening/QRIS/campaign, tanpa kredensial rahasia.
2. Tetapkan pencocokan transaksi, field privat/bukti, token status, penanganan campaign, biaya aktual, dan aturan koreksi bersama pemilik.
3. Implementasikan request dan instruksi manual dengan data uji.
4. Implementasikan verifikasi penerimaan dan alokasi admin secara atomik.
5. Implementasikan pemberitahuan pengalihan dan tautan Instagram.
6. Jalankan alur ujung ke ujung termasuk transaksi ganda, dana berlebih, pembatalan, dan dua admin bersamaan.

**Selesai:** pencatatan manual dapat digunakan dan ditelusuri; progres hanya berasal dari penerimaan terverifikasi. Belum otomatis menerima izin peluncuran.

### Fase 5 — Persiapan dan peluncuran terbatas

1. Tentukan hosting gratis yang sesuai kebutuhan dan ketentuannya; konfirmasi sebelum membuat koneksi/deployment.
2. Ganti denah sementara, foto, dan konten contoh dengan materi yang disetujui sekolah. Jika denah asli belum ada, konfirmasi apakah denah sementara boleh dipakai publik.
3. Konfirmasi rekening/QRIS/tautan, hak admin, backup, prosedur verifikasi, dan informasi dana bersih.
4. Lakukan pemeriksaan akhir, tulis panduan pengurus, dan ajukan hasil konkret untuk persetujuan.
5. Deploy dan aktifkan donasi sungguhan hanya setelah izin eksplisit.

**Selesai:** website publik berfungsi; pengurus memahami verifikasi dan pengalihan; tidak ada data simulasi yang dianggap donasi nyata.

### Setelah MVP — memerlukan keputusan baru

Integrasi pembayaran otomatis, laporan pengerjaan, galeri sebelum/sesudah, atau fitur lain hanya dapat masuk setelah perubahan scope disetujui dan README diperbarui. Tidak ada pekerjaan otomatis untuk fitur-fitur tersebut.
