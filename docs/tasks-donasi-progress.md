# Tugas: palet 3D seragam dan donasi dengan konfirmasi admin

Dibuat 22 November 2026. Permintaan pemilik: samakan tone warna bangunan 3D, dan tambahkan
progress donasi per ruangan, form donasi (anonim/tidak, ruangan + kebutuhan, nominal, QRIS atau
transfer rekening yayasan), serta dashboard admin untuk konfirmasi manual dengan catatan
"dikonfirmasi paling lambat 24 jam".

Keputusan pemilik: QRIS statis + rekening yayasan (tanpa payment gateway), unggah bukti
**opsional**, data donatur **nama + WhatsApp/email** (anonim hanya menyembunyikan nama dari publik).

## Status

| ID | Tugas | Status |
| --- | --- | --- |
| A1 | Palet seragam di `merge_campus.py` (atap merah bata, dinding putih hangat, trim & baja abu) | Selesai |
| B1 | Migrasi `20261122000000_donasi_progress.sql`: kolom, validasi, RPC progress publik, verify/reject, bucket | Selesai, diuji di PGlite; **belum diterapkan ke Supabase live** |
| C1 | `src/services/catalog.ts`: kebutuhan + progress per ruangan (mock/live) | Selesai |
| C2 | `src/services/donations.ts`: buat donasi, unggah bukti, daftar/konfirmasi/tolak admin | Selesai |
| D1 | Progress bar ruangan & kebutuhan + catatan `*` 24 jam di panel ruangan | Selesai |
| D2 | Form donasi 4 langkah (`DonationForm.tsx`) + instruksi bayar & unggah bukti (`PaymentInstructions.tsx`) | Selesai |
| E1 | `DonationRequestsManager.tsx` di `/admin`: tab menunggu/dikonfirmasi/ditolak, lihat bukti, konfirmasi nominal diterima, tolak dengan alasan, tanda "Lewat 24 jam" | Selesai |
| E2 | `ChannelConfig.tsx`: QRIS (unggah gambar) & rekening yayasan, aktif/nonaktif | Selesai |
| F1 | Terapkan migrasi ke Supabase live, isi QRIS & rekening asli, set `VITE_DATA_MODE=live` | **Menunggu persetujuan pemilik** (README §8) |

## Alur data

1. Donatur memilih ruangan → kebutuhan (atau dana umum) → nominal (min Rp10.000) → data diri → metode.
2. `donation_requests` dibuat berstatus `pending`. Trigger memaksa kolom verifikasi kosong,
   mewajibkan kontak, dan memastikan kebutuhan milik ruangan yang dipilih.
3. Donatur membayar lewat QRIS/rekening dan boleh mengunggah bukti ke bucket privat
   `donation-proofs/<id>/…` (hanya untuk request pending ≤ 7 hari; maks 5 MB).
4. Admin membuka `/admin` → **Donasi masuk** → Periksa → isi nominal yang benar-benar diterima →
   `verify_donation_request` membuat `receipts` + `allocations` dan mencatat `audit_logs`.
5. Progress publik dibaca lewat `get_public_room_progress()` / `get_public_need_progress()`
   (SECURITY DEFINER, hanya angka agregat). Data donatur tidak pernah bisa dibaca publik.

Mode demo (`VITE_DATA_MODE=mock`): data tersimpan di localStorage browser, `/admin` bisa dibuka
tanpa login dan menampilkan label "Mode demo"; QRIS dan rekening adalah contoh.

## Cara uji

- Mode demo: buka `/`, pilih ruangan → Donasi untuk ruangan ini → isi form → unggah bukti →
  Selesai. Buka `/admin` di tab lain → Periksa → Konfirmasi. Progress di tab pertama naik.
- Mode live (setelah F1): ulangi alur di atas; cek `donation_requests`, file di bucket, `receipts`,
  `allocations`, dan pastikan anon tidak bisa `select` dari `donation_requests` maupun bucket bukti.
- SQL: semua migrasi + seed berhasil dijalankan di PGlite dengan stub skema `auth`/`storage`;
  anon diblok dari verify, select request, unggah ke folder acak/request terverifikasi;
  admin verify/reject berjalan; progress publik bertambah sesuai nominal diterima.
