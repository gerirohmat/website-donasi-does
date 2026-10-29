# Peta 3D sekolah

Diperbarui: 19 Oktober 2026. Permintaan pemilik: 18 Oktober 2026.

## Aset dan penggabungan

Diperbarui 29 Oktober 2026: pemilik mengekspor ulang peta per bangunan di
`maps/website map donation/`. Kelima GLB digabung menjadi satu aset website
`public/maps/3d/campus.glb` (2.700.168 byte) oleh
`maps/website map donation/merge_campus.py` (Blender 5.2, `-b --factory-startup`):

```
blender -b --factory-startup --python merge_campus.py -- "<folder website map donation>" "<out>/campus.glb" "<folder render>"
```

| Sumber | Mesh di campus.glb | Isi |
| --- | --- | --- |
| `SMIRealisTingkat.glb` | `AULA` + `GROUND` | Aula dan sayap pantry; tapak tanah dipisah menjadi GROUND |
| `KELAS.glb` | `KELAS` | Ruang kelas |
| `STUDIO.glb` | `STUDIO` | Ruang mentor dan blok kecil di belakangnya |
| `asrama.glb` | `ASRAMA` | Blok asrama kanan dan blok di depannya |
| `toilet.glb` | `TOILET` | Toilet dan bangunan kecil di sampingnya |

Kelima file sudah memiliki world coordinates yang selaras; skrip hanya
menerapkan transform node, tanpa centering atau normalisasi skala. Skrip juga
membuang ground duplikat dari STUDIO (z-fighting dengan ground utama) dan
1.192 face nyasar sekitar 1,5 km dari ASRAMA, lalu memakai satu material per
warna palet. File `.blend` dan GLB sumber tidak diubah. GLB lama
(`kelas.glb`, `smirealis.glb`) dihapus dari `public/`; sumbernya tetap ada di
`maps/maps-3d/`.

ASRAMA berisi ±1,8 juta vertex (sebagian besar material MIDGRAY) dan
merupakan bagian terberat. Jika performa HP kurang, optimasi ulang
`asrama_lowpoly.blend` dengan budget segitiga lebih kecil.

Model memakai KHR_draco_mesh_compression. Decoder WASM dan wrapper berasal
 dari `node_modules/three/examples/jsm/libs/draco/gltf/`, disalin ke `public/draco/`.
Aset memakai `import.meta.env.BASE_URL`, tanpa CDN atau layanan model eksternal.
Browser memerlukan WebGL2 dan WebAssembly. Paket yang ditambahkan: Three.js
0.186.1 dan @types/three 0.186.0. Saat memperbarui decoder, salin pasangan
wrapper/WASM dari versi Three.js yang sama.

Referensi: `maps/maps-3d/referensi-design-website-maps.png`.
Beranda mengikuti susunan peta utama, kontrol mengambang, dan panel informasi
kanan, dengan tema gelap dan aksen merah dari website sebelumnya.
Pada mobile panel berada di bawah peta.

## File implementasi

| File | Tanggung jawab |
| --- | --- |
| `src/components/SchoolMap3D.tsx` | GLTF/Draco loader, kamera, OrbitControls, raycast, proyeksi penanda, loading/error/retry, cleanup GPU |
| `src/components/SchoolMapBoundary.tsx` | Fallback jika modul viewer gagal dimuat |
| `src/domain/campus-3d.ts` | Lokasi aset, koordinat penanda, ID ruangan, batas area klik |
| `src/pages/HomePage.tsx` | Pilihan 3D/2D, navigasi ruangan, panel kebutuhan, petunjuk Kitabisa |
| `src/styles/campus.css` | Layout desktop/mobile dan tema khusus beranda |

Renderer membatasi pixel ratio ke 1,5. Draw dilakukan ketika kamera, ukuran
layar, atau pilihan ruangan berubah, serta saat putar otomatis aktif. Draw
berhenti ketika viewer di luar viewport atau tab tersembunyi. Shadow dihitung
setelah model dimuat. Resource model, kontrol, decoder, observer, shadow, dan
renderer dibersihkan ketika viewer dilepas.

## Ruangan dan area klik

Setiap bangunan adalah satu node bernama di campus.glb. GLTFLoader memecah
node multi-material menjadi Group; viewer menyimpan nama node teratas di
`userData.building`. Klik memilih lokasi berdasarkan nama bangunan itu; AULA
berisi dua lokasi (Pantry dan Aula) sehingga dibedakan dengan `bounds` XZ.
Klik GROUND tidak memilih ruangan; drag tidak dianggap klik.

| Penanda | ID | Mesh | Detail |
| --- | --- | --- | --- |
| Toilet | r4 | TOILET | Kamar Mandi |
| Asrama | r3 | ASRAMA | Asrama |
| Ruang Mentor | r2 | STUDIO | Ruang Mentor |
| Ruang Kelas | r1 | KELAS | Ruang Kelas 1 |
| Pantry | r5 | AULA | Dapur |
| Aula | r6 | AULA | Aula |

Untuk koreksi penanda, ubah `position` (dan `bounds` untuk cincin sorotan
atau pemisah Pantry/Aula) di `src/domain/campus-3d.ts`. Pembagian bangunan
sendiri mengikuti file per bangunan dari pemilik. Daftar ruangan menjadi
alternatif keyboard dan tetap tersedia ketika 3D gagal.

## Kebutuhan dan donasi

Kebutuhan memakai `src/domain/needs.ts`, ruangan memakai `src/domain/rooms.ts`.
Dua kebutuhan kelas yang tersedia adalah fixture dan diberi label
“Data contoh · belum terverifikasi”. Ruangan lain menampilkan pesan rincian
belum tersedia, tanpa membuat angka atau kebutuhan baru.

Semua ajakan donasi menggunakan KITABISA_URL dari `src/lib/config.ts`.
Pemilihan ruangan tidak membuat campaign atau alokasi pembayaran baru.
Pembayaran dilanjutkan di tab Kitabisa; membuka tautan tidak dianggap
pembayaran berhasil. Tidak ada transaksi atau database yang diubah.

## Hasil pemeriksaan

Pemeriksaan lokal 18–19 Oktober 2026:

- Build integrasi TypeScript/Vite berhasil.
- Chrome headless memuat kedua GLB dan decoder lokal tanpa exception runtime.
- Lebar 360, 390, 768, 1366 px: tidak ada overflow horizontal; tujuh penanda terlihat.
- Semua tujuh penanda dan tujuh area bangunan membuka detail yang sesuai.
- Daftar ruangan, Tutup, dan target tautan campaign diperiksa.
- Zoom mengubah proyeksi; drag memutar tanpa memilih; tampak atas dan reset berfungsi.
- Putar otomatis dapat diaktifkan/dihentikan; reduced motion menghentikan pulsa penanda.
- Enter pada penanda native membuka detail kelas dengan keyboard browser.
- Pergantian 2D/3D tetap mendukung pemilihan; 2D memiliki tujuh penanda.
- Request GLB diblokir: tampil error, 2D tetap digunakan, pemuatan berikutnya berhasil.
- Simulasi WEBGL_lose_context: tampil error dan Coba lagi memulihkan viewer.

Belum diuji pada HP fisik, GPU low-end, Safari/iOS, atau akun admin.
Performa GPU headless tidak mewakili perangkat pengguna. Kebutuhan nyata
serta konfirmasi zonasi oleh pemilik belum tersedia.

## Pemeriksaan manual

1. Jalankan `npm run build`, lalu `npm run dev -- --host 127.0.0.1`.
2. Buka URL Vite; pastikan loading hilang dan seluruh kampus terlihat.
3. Geser peta, gunakan wheel/pinch untuk zoom, lalu coba semua tombol kamera.
4. Pilih enam penanda dan area atap terkait; cocokkan dengan tabel ID di atas.
5. Gunakan daftar ruangan serta Tab/Enter/Spasi; tutup detail ruangan.
6. Periksa tujuan tautan Kitabisa tanpa mengirim pembayaran.
7. Beralih ke 2D dan kembali ke 3D; pilih ruangan di kedua tampilan.
8. Ulangi pada ukuran layar di atas dan HP fisik jika tersedia.

Rujukan loader: https://threejs.org/docs/pages/GLTFLoader
 dan https://threejs.org/docs/pages/DRACOLoader.html.

## Mode fokus — 28 Oktober 2026

Mode fokus mengaktifkan kamera terbang (duration 800ms) ke bangunan terpilih, membatasi elemen visual, dan menerapkan transparansi pada area di luar lokasi fokus.

Teknik implementasi (diperbarui 29 Oktober 2026, menggantikan clipping planes):
- **Isolasi per mesh:** Bangunan dengan `mesh` lokasi terpilih tetap solid. Bangunan lain menukar materialnya ke salinan transparan (opacity 0.12, `depthWrite = false`) dan tidak memberi bayangan. GROUND selalu solid.
- **Konfigurasi:**
  - `DEFAULT_FOCUS_DISTANCE`: 42 (jarak kamera saat fokus jika `focusDistance` tidak ditentukan).
  - Penanda (pin): Hanya penanda lokasi yang sedang difokuskan yang ditampilkan.

Karena isolasi memakai mesh, bangunan tetangga tidak lagi terpotong oleh kotak `bounds`. Fokus Pantry menampilkan seluruh mesh AULA. Fokus dapat keluar dengan tombol "Kembali ke kampus", Esc, atau klik di area kosong/ground. Animasi mengikuti `prefers-reduced-motion`.

Pemeriksaan 29 Oktober 2026 (Chrome headless, 1366×900, build produksi): campus.glb dan decoder dimuat tanpa error; enam penanda tampil; penanda Ruang Mentor, Pantry, dan Asrama membuka detail yang benar dengan bangunan lain transparan; klik kanvas pada atap Kelas membuka Ruang Kelas 1. Belum diuji di HP fisik.
