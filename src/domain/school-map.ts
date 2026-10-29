interface SchoolMapMarker {
  id: string;
  roomId: string;
  label: string;
  accessibleName: string;
  /** Posisi titik dalam persen dari gambar asli, tanpa crop. */
  x: number;
  y: number;
}

// Mengikuti maps/map-sekolah-indikator.png. Kedua bangunan asrama
// menggunakan detail ruangan Asrama yang sama pada data saat ini.
export const SCHOOL_MAP_MARKERS: SchoolMapMarker[] = [
  { id: 'toilet', roomId: 'r4', label: 'TOILET', accessibleName: 'Toilet / Kamar Mandi', x: 44, y: 8.3 },
  { id: 'asrama-kiri', roomId: 'r3', label: 'ASRAMA', accessibleName: 'Asrama bangunan kiri', x: 43.2, y: 22.4 },
  { id: 'asrama-kanan', roomId: 'r3', label: 'ASRAMA', accessibleName: 'Asrama bangunan kanan', x: 58, y: 30.6 },
  { id: 'ruang-mentor', roomId: 'r2', label: 'RUANG MENTOR', accessibleName: 'Ruang Mentor', x: 42.1, y: 37.8 },
  { id: 'ruang-kelas', roomId: 'r1', label: 'RUANG KELAS', accessibleName: 'Ruang Kelas', x: 40.6, y: 55.8 },
  { id: 'pantry', roomId: 'r5', label: 'PANTRY', accessibleName: 'Pantry / Dapur', x: 36.5, y: 73.3 },
  { id: 'aula', roomId: 'r6', label: 'AULA', accessibleName: 'Aula', x: 46.8, y: 76.6 },
];
