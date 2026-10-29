export interface Need {
  id: string;
  roomId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

// Fixture sementara untuk pratinjau UI. Nama dan nominal bukan kebutuhan
// terverifikasi maupun laporan penerimaan donasi sekolah.
export const NEEDS: Need[] = [
  { id: 'n1', roomId: 'r1', name: 'Cat Dinding', targetAmount: 500000, currentAmount: 100000 },
  { id: 'n2', roomId: 'r1', name: 'Lampu LED', targetAmount: 200000, currentAmount: 0 },
  { id: 'n3', roomId: 'r1', name: 'Papan Tulis', targetAmount: 750000, currentAmount: 0 },
  { id: 'n4', roomId: 'r2', name: 'Meja Kerja Mentor', targetAmount: 1200000, currentAmount: 0 },
  { id: 'n5', roomId: 'r2', name: 'Kursi Kerja Mentor', targetAmount: 650000, currentAmount: 0 },
  { id: 'n6', roomId: 'r2', name: 'Rak Buku Referensi', targetAmount: 850000, currentAmount: 0 },
  { id: 'n7', roomId: 'r3', name: 'Kasur dan Bantal', targetAmount: 2500000, currentAmount: 0 },
  { id: 'n8', roomId: 'r3', name: 'Lemari Pakaian Siswa', targetAmount: 1800000, currentAmount: 0 },
  { id: 'n9', roomId: 'r3', name: 'Kipas Angin Asrama', targetAmount: 700000, currentAmount: 0 },
  { id: 'n10', roomId: 'r4', name: 'Perbaikan Kran dan Pipa', targetAmount: 600000, currentAmount: 0 },
  { id: 'n11', roomId: 'r4', name: 'Penggantian Keramik Lantai', targetAmount: 1500000, currentAmount: 0 },
  { id: 'n12', roomId: 'r4', name: 'Perlengkapan Kebersihan Toilet', targetAmount: 300000, currentAmount: 0 },
  { id: 'n13', roomId: 'r5', name: 'Kompor dan Regulator Gas', targetAmount: 950000, currentAmount: 0 },
  { id: 'n14', roomId: 'r5', name: 'Peralatan Masak', targetAmount: 800000, currentAmount: 0 },
  { id: 'n15', roomId: 'r5', name: 'Rak Penyimpanan Bahan Makanan', targetAmount: 650000, currentAmount: 0 },
  { id: 'n16', roomId: 'r6', name: 'Sound System Kegiatan', targetAmount: 3500000, currentAmount: 0 },
  { id: 'n17', roomId: 'r6', name: 'Kursi Lipat Aula', targetAmount: 2400000, currentAmount: 0 },
  { id: 'n18', roomId: 'r6', name: 'Layar Proyektor', targetAmount: 1100000, currentAmount: 0 },
];
