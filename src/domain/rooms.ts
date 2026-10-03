export type AreaType = 'ruang-kelas' | 'ruang-mentor' | 'asrama' | 'kamar-mandi' | 'pantry' | 'aula';

export interface Room {
  id: string;
  name: string;
  type: AreaType;
  svgAreaId: string;
}

export const ROOMS: Room[] = [
  { id: 'r1', name: 'Ruang Kelas 1', type: 'ruang-kelas', svgAreaId: 'area-kelas-1' },
  { id: 'r2', name: 'Ruang Mentor', type: 'ruang-mentor', svgAreaId: 'area-mentor' },
  { id: 'r3', name: 'Asrama', type: 'asrama', svgAreaId: 'area-asrama' },
  { id: 'r4', name: 'Kamar Mandi', type: 'kamar-mandi', svgAreaId: 'area-toilet' },
  { id: 'r5', name: 'Dapur', type: 'pantry', svgAreaId: 'area-pantry' },
  { id: 'r6', name: 'Aula', type: 'aula', svgAreaId: 'area-aula' },
];
