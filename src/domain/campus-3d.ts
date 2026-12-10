/** World coordinates from the merged campus GLB (glTF uses Y up).
 * Each building is one named top-level node (AULA, KELAS, STUDIO, ASRAMA, TOILET) plus a shared GROUND,
 * built from the owner's per-building exports by `maps/website map donation/merge_campus.py`.
 * AULA also holds the pantry wing, so those two locations are told apart by `bounds`.
 */
export interface CampusLocation {
  id: string;
  roomId: string;
  label: string;
  /** Mesh name in campus.glb that stays solid while this location is focused. */
  mesh: string;
  position: [number, number, number];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  focusDistance?: number;
}

export const DEFAULT_FOCUS_DISTANCE = 42;

export function firstLocationForRoom(roomId: string) {
  return CAMPUS_LOCATIONS.find((location) => location.roomId === roomId);
}

export const CAMPUS_MODELS = [
  { id: 'campus', path: 'maps/3d/campus.glb' },
] as const;

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  { id: 'toilet', roomId: 'r4', label: 'Toilet', mesh: 'TOILET', position: [2.5, 5, -54], bounds: { minX: -9.2, maxX: 11.5, minZ: -58, maxZ: -39.2 } },
  { id: 'asrama', roomId: 'r3', label: 'Asrama', mesh: 'ASRAMA', position: [14, 9.5, -40], bounds: { minX: 5.5, maxX: 25.3, minZ: -55.7, maxZ: -20.6 } },
  { id: 'ruang-mentor', roomId: 'r2', label: 'Ruang Mentor', mesh: 'STUDIO', position: [0, 7.5, -33], bounds: { minX: -7, maxX: 6.6, minZ: -48, maxZ: -21.5 } },
  { id: 'ruang-kelas', roomId: 'r1', label: 'Ruang Kelas', mesh: 'KELAS', position: [-1, 6.5, -14], bounds: { minX: -7.3, maxX: 5.9, minZ: -21.6, maxZ: -6.1 } },
  { id: 'pantry', roomId: 'r5', label: 'Pantry', mesh: 'AULA', position: [-6, 5.8, 1], bounds: { minX: -10.5, maxX: -2, minZ: -6, maxZ: 10 } },
  { id: 'aula', roomId: 'r6', label: 'Aula', mesh: 'AULA', position: [5, 11.5, 4], bounds: { minX: -2, maxX: 14.5, minZ: -8.5, maxZ: 16.5 } },
];

/** Location for a clicked building mesh; buildings with several locations fall back to the XZ bounds. */
export function findCampusLocation(mesh: string, x: number, z: number): CampusLocation | undefined {
  const candidates = CAMPUS_LOCATIONS.filter((location) => location.mesh === mesh);
  if (candidates.length <= 1) return candidates[0];
  const inside = candidates.find(({ bounds: b }) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ);
  if (inside) return inside;
  const distance = ({ position: [px, , pz] }: CampusLocation) => (px - x) ** 2 + (pz - z) ** 2;
  return candidates.reduce((best, location) => (distance(location) < distance(best) ? location : best));
}
