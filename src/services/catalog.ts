import { NEEDS } from '../domain/needs';
import { ROOMS } from '../domain/rooms';
import { isMockMode } from '../lib/config';
import { mockStore } from './mock-store';
import { supabase } from './supabase';

export interface CatalogNeed {
  /** Fixture id (mock) or database UUID (live). */
  id: string;
  roomId: string;
  name: string;
  target: number;
  collected: number;
}

export interface RoomProgress {
  /** Fixture room id (r1–r6). */
  roomId: string;
  /** Database room UUID in live mode. */
  dbId?: string;
  target: number;
  collected: number;
  needs: CatalogNeed[];
}

export type Catalog = Record<string, RoomProgress>;

function emptyCatalog(): Catalog {
  return Object.fromEntries(ROOMS.map((room) => [room.id, { roomId: room.id, target: 0, collected: 0, needs: [] }]));
}

function mockCatalog(): Catalog {
  const verified = mockStore.requests().filter((request) => request.status === 'verified');
  const catalog = emptyCatalog();
  for (const need of NEEDS) {
    const donated = verified.filter((request) => request.needId === need.id).reduce((sum, request) => sum + (request.verifiedAmount ?? 0), 0);
    catalog[need.roomId]?.needs.push({ id: need.id, roomId: need.roomId, name: need.name, target: need.targetAmount, collected: need.currentAmount + donated });
  }
  for (const room of Object.values(catalog)) {
    const general = verified.filter((request) => request.roomId === room.roomId && !request.needId).reduce((sum, request) => sum + (request.verifiedAmount ?? 0), 0);
    room.target = room.needs.reduce((sum, need) => sum + need.target, 0);
    room.collected = room.needs.reduce((sum, need) => sum + need.collected, 0) + general;
  }
  return catalog;
}

async function liveCatalog(): Promise<Catalog> {
  const [rooms, needs, roomProgress, needProgress] = await Promise.all([
    supabase.from('rooms').select('id, svg_area_id').eq('publication_status', 'published'),
    supabase.from('needs').select('id, room_id, nama').eq('publication_status', 'published').eq('lifecycle_status', 'active').order('created_at'),
    supabase.rpc('get_public_room_progress'),
    supabase.rpc('get_public_need_progress'),
  ]);
  const error = rooms.error ?? needs.error ?? roomProgress.error ?? needProgress.error;
  if (error) throw new Error(error.message);

  const catalog = emptyCatalog();
  const byDbId = new Map<string, RoomProgress>();
  for (const row of rooms.data ?? []) {
    const fixture = ROOMS.find((room) => room.svgAreaId === row.svg_area_id);
    if (!fixture) continue;
    catalog[fixture.id].dbId = row.id;
    byDbId.set(row.id, catalog[fixture.id]);
  }
  for (const row of (roomProgress.data ?? []) as { room_id: string; target_rupiah: number; collected_rupiah: number }[]) {
    const room = byDbId.get(row.room_id);
    if (room) { room.target = row.target_rupiah ?? 0; room.collected = row.collected_rupiah ?? 0; }
  }
  const needAmounts = new Map(((needProgress.data ?? []) as { need_id: string; target_rupiah: number; collected_rupiah: number }[])
    .map((row) => [row.need_id, row]));
  for (const row of needs.data ?? []) {
    const room = byDbId.get(row.room_id);
    if (!room) continue;
    const amounts = needAmounts.get(row.id);
    room.needs.push({ id: row.id, roomId: room.roomId, name: row.nama, target: amounts?.target_rupiah ?? 0, collected: amounts?.collected_rupiah ?? 0 });
  }
  return catalog;
}

/** Needs and confirmed-donation progress for every map room. */
export async function loadCatalog(): Promise<Catalog> {
  return isMockMode ? mockCatalog() : liveCatalog();
}

export function initialCatalog(): Catalog {
  return isMockMode ? mockCatalog() : emptyCatalog();
}
