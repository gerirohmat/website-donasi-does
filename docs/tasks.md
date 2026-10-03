# Checklist Tugas — Donasi Sekolah

Dokumen tugas proyek berada di `docs/tasks.md` (bukan `docs/task.md`). Pembaruan 3 Oktober 2026: tambahkan pekerjaan lanjutan berdasarkan peninjauan kode dan permintaan pemilik. Checklist lama merupakan catatan progres sebelumnya; tanda selesai belum menjadi bukti bahwa seluruh kriteria penerimaan sudah terpenuhi. Tugas lanjutan di bawah harus diverifikasi sebelum peluncuran.

## Fase 1 — Fondasi Prototype
- [x] Ajukan versi Node, package manager, dan daftar dependency.
- [x] Inisialisasi React/Vite/TypeScript, lint, format, script pemeriksaan.
- [x] Buat token warna dan layout responsif dasar.
- [x] Buat tipe data, service mock, fixtures enam area, dan SVG sementara.

## Fase 2 — Pengalaman Publik Prototype
- [x] Tampilkan SVG, hubungkan area ke panel.
- [x] Lengkapi enam area dan daftar alternatif.
- [x] Lengkapi panel ruangan, biaya, target, progres, pilihan kebutuhan.
- [x] Tambahkan form donasi, instruksi simulasi, status simulasi, penutupan target.
- [x] Periksa responsivitas, keyboard, dan error.

## Fase 3 — Data dan Admin
- [x] Selesaikan kontrak skema, RLS, perhitungan saldo.
- [x] Ajukan penggunaan Supabase dan migrasi.
- [x] Buat login pengurus.
- [x] Buat modul pengelolaan ruangan, kebutuhan, item biaya.
- [x] Buat sistem persetujuan revisi.
- [x] Buat penerimaan, alokasi, audit, dan penyesuaian.

## Fase 4 — Jalur Donasi Manual
- [x] Konfirmasi detail kanal pembayaran.
- [x] Implementasi request, instruksi manual, verifikasi, alokasi.
- [x] Implementasi notifikasi pengalihan dan tautan Instagram.
- [ ] Uji alur ujung ke ujung.

## Fase 5 — Persiapan Peluncuran
- [ ] Pilih hosting, ganti aset, finalisasi dokumentasi.
- [ ] Deploy dan aktifkan donasi.

## Refactor UI (Tambahan)
- [x] Migrasi dari CSS vanilla ke Tailwind CSS.
- [x] Integrase shadcn/ui components.
- [x] Refactor semua komponen (HomePage, AdminLogin, RoomManager, ReceiptManager, AllocationManager, ChannelConfig, RevisionApproval, AdminPage, DonationForm).

## Prioritas 1 — Identitas Donatur dan Konsistensi Data

- [x] Tambahkan field nama donatur saat opsi **Donasi Anonim** tidak dicentang. Nama wajib diisi, dipangkas spasi awal/akhir, dan tidak boleh hanya berisi spasi. Jangan mewajibkan pola nama yang membatasi nama satu kata.
- [x] Saat anonim dicentang, sembunyikan field nama dan jangan kirim atau simpan nama pada permintaan tersebut. Saat opsi diubah kembali, aturan wajib nama kembali berlaku.
- [x] Tambahkan kontrak `donor_name` nullable pada tipe data, service, dan rancangan migrasi. Validasi di server: non-anonim wajib memiliki nama yang tidak kosong; anonim menyimpan nama sebagai `null`. Penerapan migrasi mengikuti persetujuan proyek.
- [x] Batasi akses nama donatur untuk pengurus berwenang. Nama tidak muncul pada halaman publik, agregat, URL status, atau log publik. Nama donatur bukan otomatis nama pemilik rekening pengirim. **Implementasi: RLS policy di Supabase (pending penerapan ke DB live).**
- [x] Satukan sumber data beranda, denah, detail kebutuhan, dan form. Pisahkan mode mock dari mode Supabase; jangan mengirim ID contoh atau kanal simulasi ke database nyata. **Implementasi: `VITE_DATA_MODE` config + `donationService` yang switch antara mock dan Supabase.**
- [x] Saat tujuan berasal dari tombol Donasi pada kebutuhan/ruangan, tampilkan ringkasan tujuan yang sudah terisi dan opsi **Ubah**. **Implementasi: `DonationSummary` component dengan tombol Ubah untuk edit tujuan.**
- [x] Kosongkan pilihan kebutuhan ketika ruangan berubah; validasi ulang di server bahwa kebutuhan berada pada ruangan terpilih, dipublikasikan, aktif, dan masih menerima permintaan baru.

## Prioritas 2 — Instruksi Pembayaran yang Bisa Diselesaikan Pengguna

- [x] Ganti modal sukses setelah pembuatan permintaan dengan tampilan instruksi pembayaran. Gunakan pesan **Permintaan donasi dibuat**, bukan klaim pembayaran berhasil atau instruksi telah dikirim.
- [x] Pertahankan nominal cepat Rp25.000, Rp50.000, Rp100.000 dan nominal bebas; tampilkan format rupiah dengan pemisah ribuan serta pesan validasi di dekat input.
- [ ] Tampilkan metode pembayaran sebagai kartu pilihan yang nyaman disentuh dan dapat digunakan dengan keyboard. Hanya tampilkan kanal aktif dan disetujui; tampilkan pesan jelas jika belum ada kanal.
- [ ] Rancang data kanal transfer terstruktur: nama bank, nomor rekening sebagai teks, nama resmi pemilik rekening, dan instruksi tambahan. Nomor rekening harus mempertahankan nol di awal. Gunakan placeholder simulasi sampai detail resmi tersedia.
- [x] Tampilkan tujuan, nominal, bank, nomor rekening, dan nama penerima pada instruksi transfer; tambahkan **Salin rekening** dan **Salin nominal**, umpan balik setelah menyalin, serta penanganan jika clipboard gagal.
- [ ] Tambahkan **Simpan instruksi pembayaran** dan mekanisme membuka kembali instruksi/status tanpa akun menggunakan token aman. Jangan menaruh nama atau referensi bank pada URL; batasi data yang ditampilkan pada status.
- [ ] Setelah kanal QRIS resmi tersedia dan disetujui, tampilkan gambar QRIS, nama penerima, nominal yang harus dibayar, dan tombol **Unduh QRIS**. Pada simulasi, gunakan aset contoh berlabel simulasi.
- [ ] Jelaskan bahwa QRIS statis membutuhkan input nominal di aplikasi pembayaran. Berikan petunjuk penggunaan gambar dari galeri hanya jika aplikasi mendukung; sediakan transfer bank sebagai alternatif untuk pengguna pada satu HP.
- [ ] Tampilkan identitas yayasan, rincian penggunaan dana, kontak resmi yang telah disetujui, dan waktu pembaruan progres terakhir agar pengguna dapat memeriksa tujuan donasi.

## Prioritas 3 — Konfirmasi dan Verifikasi Manual

- [ ] Finalisasi informasi pencocokan pembayaran sebelum implementasi konfirmasi: waktu transfer, nama pengirim sesuai transaksi, referensi, dan kebutuhan bukti. Jangan mewajibkan data pribadi tambahan yang belum disetujui.
- [ ] Tambahkan tombol **Saya sudah transfer** sebagai pengajuan konfirmasi. Pisahkan status permintaan dibuat/belum dikonfirmasi, menunggu verifikasi, terverifikasi, dan ditolak; dokumentasikan transisi dan alasan penolakan yang aman ditampilkan.
- [ ] Buat antrean admin untuk mencocokkan konfirmasi dengan mutasi rekening/kanal asli. Bukti gambar atau tombol konfirmasi tidak cukup untuk menyatakan pembayaran diterima.
- [ ] Hubungkan penerimaan dengan permintaan dan kanal pembayaran; catat nominal aktual, biaya aktual, referensi transaksi, petugas, serta waktu verifikasi.
- [ ] Cegah pengiriman berulang dan pencatatan transaksi yang sama dua kali. Pembayaran dengan nominal sama dari donatur berbeda harus dapat dibedakan; jangan mengandalkan nominal atau nama donatur saja.
- [ ] Perbarui status dan progres hanya setelah verifikasi. Permintaan yang sudah dibuat tetap dapat dicatat jika uang masuk setelah target terpenuhi; kelebihan dana ditangani dengan riwayat dan pemberitahuan.
- [ ] Jika bukti pembayaran dipilih dalam kontrak, simpan secara privat dengan batas jenis/ukuran file dan akses pengurus berwenang. Tetapkan masa penyimpanan data pribadi sebelum peluncuran.

## Prioritas 4 — Keamanan dan Ketepatan Dana

- [ ] Audit seluruh tabel Supabase: aktifkan RLS untuk data privat dan operasi admin; batasi publik ke konten disetujui serta agregat aman. Periksa juga izin eksekusi fungsi dan akses storage jika dipakai.
- [ ] Ganti kebijakan baca publik `donation_requests` yang hanya mengecek ruangan published dengan mekanisme status bertoken aman. Publik tidak boleh membaca daftar permintaan atau identitas donatur.
- [ ] Lengkapi jalur pembuatan permintaan publik dengan validasi server dan kebijakan akses terkontrol. Tambahkan perlindungan penyalahgunaan sebelum kanal nyata diaktifkan.
- [ ] Jalankan verifikasi, alokasi, dan penyesuaian melalui operasi server yang atomik dan aman terhadap pengulangan serta dua pengurus yang bekerja bersamaan.
- [ ] Validasi biaya tidak negatif dan tidak melebihi bruto; total alokasi tidak melampaui penerimaan bersih; kebutuhan alokasi sesuai ruangan; referensi transaksi unik dalam kanal yang bersangkutan.
- [ ] Pastikan progres bersumber dari alokasi penerimaan terverifikasi dan memperhitungkan penyesuaian. Pemindahan dana umum ke kebutuhan tidak boleh menghitung uang dua kali.
- [ ] Lengkapi persetujuan publikasi kanal/konten dan audit perubahan dana. Aturan persetujuan oleh pengurus yang sama tetap menunggu keputusan pemilik.

## Prioritas 5 — Verifikasi dan Dokumentasi Sebelum Peluncuran

- [ ] Uji nama kosong, hanya spasi, nama satu kata, pergantian anonim, serta penolakan server terhadap permintaan non-anonim tanpa nama. Pastikan nama tidak tersimpan pada permintaan anonim.
- [ ] Uji alur ujung ke ujung: pilih kebutuhan → nominal → identitas → metode → instruksi → konfirmasi → verifikasi admin → pembaruan progres dan status.
- [ ] Uji pergantian ruangan, ID mock vs UUID, kanal kosong, kegagalan jaringan, klik berulang, akses status tanpa token/dengan token salah, serta akses data privat oleh publik.
- [ ] Uji referensi transaksi ganda, biaya melebihi bruto, alokasi berlebih, dua admin bersamaan, penyesuaian dana, serta uang masuk setelah target tercapai.
- [ ] Periksa viewport 360, 390, 768, dan 1366 px, keyboard, fokus dialog, label form, konten panjang, tombol salin/unduh, serta membuka kembali instruksi setelah berpindah ke aplikasi bank.
- [ ] Catat hasil pemeriksaan nyata dan kekurangan yang ditemukan pada `docs/manual-test.md`; evaluasi ulang checklist lama berdasarkan bukti tersebut.
- [ ] Selaraskan README dengan implementasi aktual, termasuk status prototype, Tailwind/komponen UI, kontrak identitas donatur, status pembayaran, dan mekanisme pencocokan yang disetujui.
- [ ] Konfirmasi detail rekening/QRIS resmi, hosting, dan persetujuan peluncuran sebelum deployment atau mengaktifkan donasi sungguhan.

## Pertimbangan Setelah Alur Manual Berjalan

- [ ] Evaluasi kebutuhan pembayaran otomatis berdasarkan jumlah transaksi, waktu verifikasi, dan kesulitan pencocokan. Integrasi payment gateway/QRIS dinamis otomatis memerlukan keputusan perubahan scope; belum menjadi tugas implementasi versi awal.
