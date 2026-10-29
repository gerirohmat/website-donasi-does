# Peta sekolah

Peta menggunakan gambar asli `maps/map-sekolah.png`, disalin ke
`public/maps/map-sekolah.png` untuk disajikan oleh Vite. Gambar tidak dipotong
agar posisi indikator tetap sesuai contoh `maps/map-sekolah-indikator.png`.

Tujuh indikator dan label diatur di `src/domain/school-map.ts`.
Koordinat `x` dan `y` adalah persentase lebar dan tinggi gambar.
Untuk mengubah lokasi, ubah koordinat tersebut. `roomId` harus merujuk
ke ID dalam `src/domain/rooms.ts` agar membuka kebutuhan yang sesuai.
Toilet membuka Kamar Mandi; Pantry membuka Dapur. Kedua bangunan Asrama
membuka detail Asrama yang sama karena data saat ini memiliki satu Asrama.

`src/components/InteractiveMap.tsx` menampilkan gambar dan tombol HTML.
Titik serta label dapat diklik dan diakses dengan Tab lalu Enter/Spasi.
Ruangan terpilih ditandai dengan lingkaran putih dan label merah.
Animasi pulsa merah ada di `src/index.css` dan berhenti ketika pengguna
memilih reduced motion pada perangkatnya.

Validasi 4 Oktober 2026: `npm run build` berhasil (TypeScript dan Vite).
Pemeriksaan Chrome headless pada lebar 360, 390, 768, dan 1366 px:
gambar termuat, tujuh indikator tersedia, dan tidak ada overflow horizontal.
Klik semua indikator membuka detail ruangan yang sesuai.
Emulasi reduced motion menghasilkan `animation-name: none`.
Screenshot pada 390 px diperiksa untuk keterbacaan dan posisi label.
Pemeriksaan pada HP fisik belum dilakukan.
Tidak ada dependency atau perubahan database untuk implementasi ini.
