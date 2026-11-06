# Tasks — Implementasi Dark Mode DOES University

Diperbarui: 4 Oktober 2026 (checklist dark mode). Tambahan integrasi 3D: 19 Oktober 2026. Pasal DM hanya berlaku saat mengerjakan ID DM; permintaan peta 3D adalah paket terpisah yang dicatat pada bagian 8.
Dokumen ini menggantikan checklist sebelumnya. Seluruh tugas implementasi di bawah belum dikerjakan.
Permintaan saat ini hanya memperjelas rencana; jangan menandai implementasi selesai karena dokumen sudah ditulis.

## 1. Hasil yang dituju

Dark mode menjadi satu-satunya tema untuk tahap ini, termasuk halaman publik dan admin.
Warna utama: latar gelap, teks terang, aksen merah.
Peta PNG asli dan tujuh indikatornya tetap berfungsi.
Alur, teks, data, dan tujuan tautan tetap sama seperti sebelum perubahan warna.

## 2. Aturan wajib untuk pelaksana

1. Baca README.md, aturan lokal yang tersedia, bagian 1–5 dokumen ini, lalu SATU tugas yang ditunjuk.
2. Kerjakan hanya ID tugas yang diminta. Jangan otomatis melanjutkan tugas berikutnya.
3. Ubah hanya file dalam daftar “File boleh diubah” tugas tersebut.
   Pengecualian bersama: boleh memperbarui checkbox dan catatan tugas itu di docs/tasks.md.
4. Untuk tugas tampilan, ubah hanya class warna, token warna, atau deklarasi CSS warna.
   Jangan mengubah layout, ukuran, teks, props, ID, state, handler, query, atau validasi.
   Perubahan aktivasi tema pada DM-01 adalah pengecualian yang dijelaskan secara eksplisit.
5. Jangan membuat komponen, halaman, route, theme provider, toggle tema, atau localStorage.
6. Jangan menambah/menghapus dependency, menjalankan generator shadcn, atau mengubah package.json.
7. Jangan mengubah src/services, src/domain, src/lib, supabase, .env, gambar di maps/public,
   konfigurasi pembayaran, URL campaign, perhitungan nominal, atau izin login.
8. Jangan menghapus komponen lama, mengaktifkan form donasi lama dari beranda,
   menghubungkan RevisionApproval ke halaman admin, atau menambah fitur yang belum terpasang.
9. Jangan melakukan refactor, format ulang seluruh file, memperbaiki bug lain, commit, push, atau deploy.
10. Jangan gunakan penggantian massal lintas proyek, CSS override global untuk semua class,
    atau !important untuk memaksa dark mode.
11. Bila perlu mengubah file di luar daftar, menemukan konflik instruksi, atau kekurangan akses:
    berhenti pada bagian itu dan laporkan file, alasan, serta keputusan yang diperlukan.
    Selesaikan bagian tugas yang tidak bergantung pada kendala tersebut.
12. Jangan login memakai akun buatan, menonaktifkan autentikasi, atau mengirim form transaksi nyata untuk menguji warna.

## 3. Keputusan teknis yang sudah ditetapkan

### Aktivasi tema

- Gunakan kelas dark statis pada elemen html di index.html.
- Gunakan darkMode: 'class' pada konfigurasi Tailwind.
- Tema tidak mengikuti tema OS; tidak ada pilihan light mode pada tahap ini.
- Terapkan color-scheme: dark pada html lewat src/index.css.
- Pertahankan React, Tailwind v3, dan komponen yang sekarang digunakan.

### Palet tetap

CSS variables disimpan sebagai kanal RGB dengan spasi, bukan nilai hex lengkap.
Contoh: --background: 9 9 11;.
Pemetaan Tailwind: background: 'rgb(var(--background) / <alpha-value>)'.
Gunakan pola yang sama pada seluruh token agar bg-primary/80 dan ring-ring/50 bekerja.
Pada CSS biasa gunakan rgb(var(--background)); jangan memakai var(--background) langsung sebagai warna.

| Token | RGB | Hex acuan | Penggunaan |
| --- | --- | --- | --- |
| background | 9 9 11 | #09090b | Latar halaman |
| foreground | 244 244 245 | #f4f4f5 | Teks utama |
| card | 24 24 27 | #18181b | Kartu, panel, dialog |
| card-foreground | 244 244 245 | #f4f4f5 | Teks kartu |
| muted | 39 39 42 | #27272a | Area pendukung, hover |
| muted-foreground | 161 161 170 | #a1a1aa | Teks sekunder dan placeholder |
| border | 113 113 122 | #71717a | Garis batas |
| input | 24 24 27 | #18181b | Latar input |
| ring | 252 165 165 | #fca5a5 | Indikator fokus |
| primary | 185 28 28 | #b91c1c | Tombol utama |
| primary-foreground | 255 255 255 | #ffffff | Teks tombol utama |
| secondary | 39 39 42 | #27272a | Tombol sekunder |
| secondary-foreground | 244 244 245 | #f4f4f5 | Teks tombol sekunder |
| accent | 252 165 165 | #fca5a5 | Teks/tautan aksen |
| accent-foreground | 69 10 10 | #450a0a | Teks di atas latar accent |
| destructive | 252 165 165 | #fca5a5 | Error/aksi berbahaya |
| destructive-foreground | 69 10 10 | #450a0a | Teks pada latar destructive |

Tambahkan destructive ke token dan pemetaan Tailwind karena tombol yang ada sudah merujuknya.
Jangan mengubah radius, font, spacing, breakpoints, plugin, atau content glob Tailwind.

### Penggantian class yang diizinkan

Terapkan hanya di file tugas aktif. Pertahankan prefix responsif dan seluruh class ukuran/layout.

| Class lama | Class pengganti |
| --- | --- |
| bg-white pada kartu/panel/form | bg-card text-card-foreground |
| bg-gray-50 atau bg-gray-100 | bg-muted |
| bg-gray-200 pada badge | bg-muted text-foreground |
| text-gray-500, text-gray-600, text-gray-700 | text-muted-foreground |
| text-gray-800, text-gray-900, text-black | text-foreground |
| border-gray-200, border-gray-300 | border-border |
| ring-offset-white | ring-offset-background |
| placeholder:text-gray-500 | placeholder:text-muted-foreground |
| hover:bg-gray-50, hover:bg-gray-100 | hover:bg-muted |
| text-red-500 pada pesan error | text-destructive |
| border-red-500 pada input error | border-destructive |

Untuk select/textarea native tambahkan bg-input text-foreground border-border.
Biarkan checkbox memakai accent-accent dan kontrol bawaan mengikuti color-scheme: dark.
Jika ada class warna yang tidak tercakup: catat lokasi dan usulan; jangan memilih warna baru secara bebas.

Palet pesan status yang boleh dipakai tanpa token tambahan:

| Makna | Latar | Border | Teks/ikon |
| --- | --- | --- | --- |
| Informasi | bg-blue-950 | border-blue-400 | text-blue-200 |
| Sukses | bg-green-950 | border-green-400 | text-green-200 |
| Peringatan | bg-yellow-950 | border-yellow-400 | text-yellow-200 |
| Error | bg-red-950 | border-red-400 | text-red-200 |

## 4. Prosedur setiap tugas

1. Pastikan tugas dependensi selesai. Jika belum, laporkan dan jangan melewatinya.
2. Baca file yang boleh diubah; catat perilaku dan class sebelum perubahan.
3. Terapkan hanya langkah tugas aktif dengan aturan/palet di atas.
4. Jalankan npm run build. Tidak perlu install dependency atau membuat unit test warna.
5. Periksa diff untuk memastikan hanya perubahan yang diizinkan.
6. Jalankan pemeriksaan spesifik tugas jika browser/akses tersedia.
   Jika tidak tersedia, catat “belum diuji” secara jelas; jangan mengarang hasil.
7. Tandai selesai hanya jika build dan kriteria tugas terpenuhi.
   Catat hasil di baris “Hasil eksekusi”; jika verifikasi wajib belum bisa dilakukan, biarkan belum selesai.
8. Laporkan hasil lalu akhiri pekerjaan untuk tugas itu.

Jika build gagal, laporkan pesan dan file terkait. Perbaiki hanya jika kegagalan berasal
dari perubahan tugas aktif dan file tersebut diizinkan. Jangan mengejar kegagalan lama di luar scope.

Format laporan:
- ID tugas:
- File diubah:
- Perubahan:
- Build: lulus/gagal beserta ringkasan.
- Pemeriksaan tampilan:
- Belum diuji/kendala:
- Status: selesai/belum selesai.

## 5. Prompt siap salin

> Kerjakan hanya tugas DM-XX di docs/tasks.md. Baca README.md dan aturan lokal,
> lalu ikuti bagian 1–5 dan batas file tugas tersebut. Jangan lanjut ke tugas lain,
> jangan menambah fitur/dependency, dan jangan mengubah logika aplikasi.
> Jalankan npm run build, periksa diff, catat hasil pemeriksaan yang benar-benar
> dilakukan, lalu perbarui checkbox tugas itu bila semua kriteria terpenuhi.
> Bila ada kendala di luar scope, laporkan tanpa memperluas pekerjaan.

Ganti DM-XX dengan satu ID. Jangan meminta “kerjakan seluruh dark mode” untuk eksekusi pertama.

## 6. Daftar tugas berurutan

### DM-01 — Aktifkan tema dan ubah token dasar

- [x] Selesai
- Dependensi: Tidak ada.
- File boleh diubah: `index.html`, `src/index.css`, `tailwind.config.js`.
- Hasil eksekusi: Build berhasil. Token RGB dan darkMode class aktif. Body background dan text sesuai spesifikasi.

Langkah:

1. Tambahkan kelas dark pada html tanpa mengganti atribut lain.
2. Tambahkan darkMode: 'class' pada konfigurasi Tailwind.
3. Ubah token :root sesuai tabel RGB; tambahkan destructive dan destructive-foreground.
4. Ubah pemetaan seluruh warna Tailwind ke rgb(var(--token) / <alpha-value>), termasuk object foreground yang bersarang.
5. Tambahkan color-scheme: dark pada html. Pertahankan aturan base body, border, font, dan CSS peta.
6. Jangan menambah tema terang atau mengubah komponen lain.

Kriteria selesai: Build berhasil. Background body #09090b, teks #f4f4f5, html memiliki kelas dark sejak HTML awal. Periksa CSS build: bg-primary/80 dan ring-ring/50 menghasilkan warna dengan alpha, bukan variabel kanal RGB mentah.


### DM-02 — Warna input bersama

- [ ] Selesai
- Dependensi: DM-01.
- File boleh diubah: `src/components/ui/input.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti bg-white, border-gray-300, ring-offset-white, dan placeholder:text-gray-500 sesuai tabel.
2. Tambahkan text-foreground; gunakan bg-input untuk latar input.
3. Pertahankan ref, props, type, padding, height, disabled, dan mekanisme focus ring.

Kriteria selesai: Build berhasil. Input login berlatar gelap; teks, placeholder, border, dan fokus terlihat. Nilai input dan atributnya tidak berubah.


### DM-03 — Warna tombol bersama

- [ ] Selesai
- Dependensi: DM-02.
- File boleh diubah: `src/components/ui/button.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Periksa variant default, outline, secondary, ghost, destructive, link menggunakan token DM-01.
2. Pada hover secondary yang memakai color-mix, bungkus kanal RGB menjadi warna lengkap: rgb(var(--secondary)) dan rgb(var(--foreground)). Pertahankan persentase campuran serta sintaks class arbitrary Tailwind yang valid.
3. Periksa class dark:bg-input/30 dan dark:hover:bg-input/50 agar teks outline tetap terbaca.
4. Pertahankan API komponen, class ukuran, import, dan seluruh perilaku ButtonPrimitive.

Kriteria selesai: Build berhasil. Tombol pada beranda/login terbaca saat normal, hover, fokus, dan disabled. Utility dengan opacity bekerja. Jangan migrasi library tombol atau memperbaiki utility ukuran pada tugas ini.


### DM-04 — Warna kartu dan dialog bersama

- [ ] Selesai
- Dependensi: DM-03.
- File boleh diubah: `src/components/ui/card.tsx`, `src/components/ui/dialog.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Pertahankan token kartu yang sudah benar; jangan menulis ulang Card bila tidak perlu.
2. Gunakan bg-card text-card-foreground pada DialogContent untuk membedakannya dari halaman.
3. Pastikan tombol tutup memakai foreground yang terbaca, termasuk data-[state=open].
4. Pertahankan bg-black/80 pada overlay, portal, animasi, ukuran, focus management, dan props.

Kriteria selesai: Build berhasil. Card dan dialog menggunakan token gelap. Diff hanya warna; tidak ada perubahan struktur/modal lifecycle. Bila dialog belum dapat dibuka melalui UI aktif, catat keterbatasan tersebut untuk DM-16.


### DM-05 — Warna beranda dan panel ruangan

- [ ] Selesai
- Dependensi: DM-04.
- File boleh diubah: `src/pages/HomePage.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti class latar putih/abu-abu, border tetap, serta teks abu-abu sesuai tabel.
2. Panel detail gunakan bg-card text-card-foreground; kartu kebutuhan gunakan bg-muted.
3. Pertahankan target text-accent dan tautan donasi berbasis primary.
4. Pertahankan selectedRoomId, handler peta/daftar, data kebutuhan, teks, URL, dan tata letak.

Kriteria selesai: Build berhasil. Pada /, pilih Ruang Kelas melalui daftar: panel gelap, target dan tombol terbaca; Tutup tetap berfungsi. Tidak ada perubahan tujuan tautan Kitabisa.


### DM-06 — Warna bingkai dan caption peta

- [ ] Selesai
- Dependensi: DM-05.
- File boleh diubah: `src/index.css`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ubah hanya background .school-map__canvas menjadi rgb(var(--card)).
2. Ubah hanya color .school-map__caption menjadi rgb(var(--muted-foreground)).
3. Jangan mengubah selector lain, koordinat, gambar, indikator merah, label, animasi, ukuran, atau overflow.

Kriteria selesai: Build berhasil. Peta asli tetap berwarna, latar area transparan gelap, caption terbaca. Tujuh indikator tersedia; kedua asrama tetap membuka Asrama.


### DM-07 — Warna informasi sekolah

- [ ] Selesai
- Dependensi: DM-06.
- File boleh diubah: `src/components/SchoolInfo.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti bg-gray-50 dan text-gray-600 sesuai tabel.
2. Pertahankan link Instagram, kondisi loading/null, teks, query Supabase, dan markup.

Kriteria selesai: Build berhasil. Footer mengikuti token tema. Jika data school_settings tidak tersedia, catat tampilan footer belum diuji; jangan membuat data agar footer muncul.


### DM-08 — Warna pemberitahuan publik

- [ ] Selesai
- Dependensi: DM-07.
- File boleh diubah: `src/components/PublicNotices.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti text-gray-700 dengan text-muted-foreground.
2. Pertahankan border-l-accent dan komponen Card.
3. Jangan mengubah query, filtering published, urutan tanggal, loading, atau kondisi daftar kosong.

Kriteria selesai: Build berhasil. Class pemberitahuan mengikuti tema. Jika tidak ada data published, catat pemeriksaan konten belum diuji; jangan membuat pemberitahuan buatan.


### DM-09 — Warna login dan kerangka admin

- [ ] Selesai
- Dependensi: DM-08.
- File boleh diubah: `src/components/admin/AdminLogin.tsx`, `src/pages/AdminPage.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti bg-white pada kartu login dan text-gray-600 pada header admin sesuai tabel.
2. Pertahankan session, signIn, signOut, reload, props, urutan komponen, dan layout.
3. Jangan memasang RevisionApproval atau route baru.

Kriteria selesai: Build berhasil. /admin tanpa login menampilkan form gelap dan input terbaca. Pemeriksaan dashboard membutuhkan akun yang tersedia secara sah; jangan melewati auth.


### DM-10 — Warna daftar ruangan admin

- [ ] Selesai
- Dependensi: DM-09.
- File boleh diubah: `src/components/admin/RoomManager.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar kartu, badge, teks sekunder, loading, dan kosong sesuai tabel.
2. Ganti text-primary pada nama ruangan dengan text-foreground agar judul terbaca.
3. Pertahankan query, status publikasi, grid, dan data ruangan.

Kriteria selesai: Build berhasil. Semua class warna di file mengikuti tabel; jika akses admin tersedia, periksa nama, jenis, badge, loading/kosong tanpa mengubah data.


### DM-11 — Warna konfigurasi kanal admin

- [ ] Selesai
- Dependensi: DM-10.
- File boleh diubah: `src/components/admin/ChannelConfig.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar form bg-gray-50 menjadi bg-muted.
2. Tambahkan warna token pada select dan textarea sesuai aturan kontrol native.
3. Pertahankan isi options, required, handler simpan, query, placeholder, dan label.

Kriteria selesai: Build berhasil. Form dan opsi select terbaca jika akun admin tersedia. Jangan mengeklik Simpan atau mengubah kanal nyata untuk pengujian warna.


### DM-12 — Warna penerimaan admin

- [ ] Selesai
- Dependensi: DM-11.
- File boleh diubah: `src/components/admin/ReceiptManager.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar form, latar item, teks sekunder, dan teks kosong sesuai tabel.
2. Pertahankan nominal text-accent dan seluruh nilai/data yang ditampilkan.
3. Jangan mengubah perhitungan bruto/biaya/net atau handler pencatatan.

Kriteria selesai: Build berhasil. Warna mengikuti token; periksa form/daftar bila akses tersedia tanpa membuat penerimaan baru.


### DM-13 — Warna alokasi admin

- [ ] Selesai
- Dependensi: DM-12.
- File boleh diubah: `src/components/admin/AllocationManager.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar form, item daftar, dan teks kosong sesuai tabel.
2. Tambahkan warna token pada kedua select native.
3. Pertahankan pilihan, nominal, loading, query, dan handler alokasi.

Kriteria selesai: Build berhasil. Form dan daftar terbaca jika akses tersedia. Jangan mengirim alokasi nyata untuk memeriksa tampilan.


### DM-14 — Audit tampilan persetujuan revisi

- [ ] Selesai
- Dependensi: DM-13.
- File boleh diubah: `src/components/admin/RevisionApproval.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Periksa file; ganti hanya class warna yang termasuk tabel bila ada.
2. Jika tidak ada class yang perlu diubah, catat 'tidak perlu perubahan'.
3. Jangan menambah UI, memperbaiki logika, atau memasang komponen ke halaman admin.

Kriteria selesai: Build berhasil. Hanya warna yang berubah atau tidak ada diff dengan alasan tercatat. Komponen tetap tidak dihubungkan ke halaman baru.


### DM-15A — Warna ringkasan donasi lama

- [ ] Selesai
- Dependensi: DM-14.
- File boleh diubah: `src/components/DonationSummary.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar dan teks abu-abu sesuai tabel.
2. Pertahankan text-accent, border-accent, dan hover:bg-accent/10 pada tombol edit.
3. Jangan mengubah props, teks kebutuhan, atau onEdit; jangan memasang komponen di beranda.

Kriteria selesai: Build berhasil. Class warna sesuai tema. Jika tidak ada akses UI aktif, catat review source saja; jangan mengklaim pengujian browser.


### DM-15B — Warna form donasi lama

- [ ] Selesai
- Dependensi: DM-15A.
- File boleh diubah: `src/components/DonationForm.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar utama, teks sekunder, border error, dan teks error sesuai tabel.
2. Gunakan palet sukses untuk pesan berhasil; tambahkan warna token pada select native.
3. Pertahankan anonim, nama wajib, validasi, nominal, channel, submit, dan data.
4. Jangan mengaktifkan form ini dalam alur Kitabisa; jangan submit transaksi.

Kriteria selesai: Build berhasil. Diff hanya class warna. Validasi dan payload tidak berubah; catat keterbatasan bila form tidak dapat diuji melalui UI aktif.


### DM-15C — Audit warna pembungkus modal donasi

- [ ] Selesai
- Dependensi: DM-15B.
- File boleh diubah: `src/components/DonationFormModal.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Periksa pewarisan tema DialogContent dari DM-04.
2. Ganti hanya class warna yang termasuk tabel jika ada; jika tidak ada, catat 'tidak perlu perubahan'.
3. Pertahankan open/onClose, props, padding, tinggi, dan scroll.

Kriteria selesai: Build berhasil. Tidak ada perubahan lifecycle atau layout. Jangan menambahkan pemicu modal baru untuk menguji.


### DM-15D — Warna modal instruksi lama

- [ ] Selesai
- Dependensi: DM-15C.
- File boleh diubah: `src/components/SuccessModal.tsx`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Ganti latar putih/abu-abu dan teks sekunder sesuai tabel.
2. Ganti blok informasi dan peringatan memakai palet status yang ditetapkan.
3. Ganti ikon Check hijau menjadi text-green-200; pertahankan teks/nominal text-accent.
4. Pertahankan rekening, instruksi, clipboard, handler tutup, dan data.
5. Jangan mengubah pesan keberhasilan atau mengaktifkan kembali alur transfer.

Kriteria selesai: Build berhasil. Diff hanya warna dan tidak ada perubahan instruksi pembayaran. Catat bila modal tidak tersedia melalui alur aktif.


### DM-16 — Verifikasi akhir dan catat hasil

- [ ] Selesai
- Dependensi: DM-15D.
- File boleh diubah: `docs/tasks.md`.
- Hasil eksekusi: Belum dikerjakan.

Langkah:

1. Jalankan npm run build; catat hasil sebenarnya.
2. Periksa / dan /admin pada lebar 360, 390, 768, dan 1366 px menggunakan browser yang tersedia.
3. Pastikan tidak ada scroll horizontal, teks terpotong, atau latar putih pada permukaan UI. Area terang dalam gambar peta bukan kesalahan tema.
4. Klik tujuh indikator; urutan detail yang diharapkan: Kamar Mandi, Asrama, Asrama, Ruang Mentor, Ruang Kelas 1, Dapur, Aula.
5. Uji pilih ruangan dari daftar dan Tutup; uji Tab/Enter/Spasi pada kontrol yang tersedia.
6. Periksa hover/fokus/disabled, reduced motion, serta reload tanpa kilatan putih.
7. Periksa keterbacaan dan ukur kontras dengan alat lokal/browser yang tersedia: teks biasa 4,5:1; teks besar dan indikator kontrol/fokus 3:1.
8. Periksa tujuan tautan Kitabisa tanpa pembayaran; jangan mengubah URL.
9. Periksa admin dengan akun yang sudah diotorisasi bila tersedia. Jangan membuat akun, fixture, halaman demo, atau data produksi.
10. Catat browser, ukuran layar, halaman yang diperiksa, hasil, dan keterbatasan. Screenshot boleh diambil secara lokal jika tidak memuat data privat.
11. Jika menemukan masalah, laporkan file dan ID tugas pemiliknya; jangan mengubah source pada DM-16.

Kriteria selesai: Build berhasil dan hasil pemeriksaan tercatat. Setiap bagian yang belum diuji disebutkan; jangan tandai validasi penuh selesai bila akses atau alat belum tersedia.

## 7. Pengendalian scope setelah pemeriksaan

- Temuan dari DM-16 dikembalikan ke ID tugas dan file yang sesuai.
- Ulangi hanya tugas pemilik temuan, lalu pemeriksaan yang terdampak.
- Masalah di luar warna/tema dicatat sebagai pekerjaan terpisah; jangan dikerjakan di checklist ini.
- Tidak perlu mengulang seluruh build/pemeriksaan bila tidak ada perubahan baru atau temuan baru.
- Penyelesaian checklist bukan izin untuk commit, publikasi, atau deployment.

## 8. Peta 3D interaktif — permintaan pemilik 18 Oktober 2026

- [x] Periksa referensi visual, kedua GLB, kompresi Draco, dan koordinat ekspor.
- [x] Tambahkan Three.js dan tipe TypeScript; sajikan GLB dan decoder secara lokal.
- [x] Gabungkan Kelas dan SMIREALIS dalam satu scene tanpa menggeser koordinat asli.
- [x] Tambahkan putar, zoom, tampak atas, reset kamera, dan putar otomatis yang bisa dihentikan.
- [x] Hubungkan tujuh penanda dan klik area bangunan ke enam detail ruangan yang tersedia.
- [x] Buat panel kebutuhan dan petunjuk donasi melalui campaign Kitabisa yang sama.
- [x] Tandai fixture sebagai data contoh; tampilkan pesan jika rincian kebutuhan belum tersedia.
- [x] Sediakan pilihan 2D, loading, retry, fallback, dan pemulihan setelah WebGL gagal.
- [x] Periksa viewport 360, 390, 768, 1366 px; semua penanda dan area klik;
  putar tanpa memilih; zoom; keyboard Enter; reduced motion; model gagal dimuat;
  kehilangan konteks WebGL; serta pergantian 2D/3D melalui Chrome headless.
- [x] Build integrasi TypeScript/Vite berhasil.
- [ ] Periksa pada HP fisik dan konfirmasi nama/zonasi ruangan dengan pemilik.

Catatan: kebutuhan memakai fixture lama, bukan data kebutuhan terverifikasi.
Paket ini tidak mencakup database, pembayaran internal, commit, atau deployment.
Panduan pemeliharaan dan batas pemeriksaan ada di `docs/campus-3d.md`.

### Koreksi titik peta 3D — 24 Oktober 2026

- [x] Bandingkan denah 2D berlabel dengan geometri tampak atas kedua GLB.
- [x] Pindahkan toilet ke bangunan melintang paling belakang, termasuk batas area klik.
- [x] Pindahkan Asrama 01 ke bangunan kecil di depan toilet dan koreksi batas ruang mentor.
- [x] Periksa tujuh area klik, empat viewport, screenshot tampak atas, dan build.
- [x] Catat koordinat koreksi dalam `docs/campus-3d.md`.

### Kebutuhan dummy semua ruangan — 24 Oktober 2026

- [x] Isi tiga kebutuhan berbeda untuk setiap jenis ruangan (18 item total).
- [x] Pertahankan ID kebutuhan kelas lama dan tambahkan ID unik untuk item baru.
- [x] Gunakan fixture lokal dengan nominal contoh; panel tetap berlabel data contoh.
- [x] Kedua penanda Asrama tetap memakai kebutuhan Asrama yang sama.
