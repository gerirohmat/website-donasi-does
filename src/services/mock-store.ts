import type { DonationProof, DonationRequest } from '../domain/donations';

/**
 * Mock-mode persistence. Data lives in this browser only (localStorage), so the
 * public page and /admin in another tab share it. Falls back to memory when storage is blocked.
 */
const KEY = 'does-mock-donations-v1';
const PROOF_KEY = 'does-mock-proofs-v1';
export const DONATIONS_CHANGED = 'does:donations-changed';

let memory: { requests: DonationRequest[]; proofs: Record<string, DonationProof[]> } = { requests: [], proofs: {} };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function notifyDonationsChanged() {
  window.dispatchEvent(new Event(DONATIONS_CHANGED));
}

/** Calls back when donations change in this tab or (mock mode) in another tab. */
export function subscribeDonations(callback: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === KEY) callback(); };
  window.addEventListener(DONATIONS_CHANGED, callback);
  window.addEventListener('storage', onStorage);
  window.addEventListener('focus', callback);
  return () => {
    window.removeEventListener(DONATIONS_CHANGED, callback);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('focus', callback);
  };
}

export const mockStore = {
  requests(): DonationRequest[] {
    return read(KEY, memory.requests);
  },
  saveRequests(requests: DonationRequest[]) {
    memory = { ...memory, requests };
    write(KEY, requests);
  },
  proofs(id: string): DonationProof[] {
    return read<Record<string, DonationProof[]>>(PROOF_KEY, memory.proofs)[id] ?? [];
  },
  addProof(id: string, proof: DonationProof) {
    const all = read<Record<string, DonationProof[]>>(PROOF_KEY, memory.proofs);
    const next = { ...all, [id]: [...(all[id] ?? []), proof] };
    memory = { ...memory, proofs: next };
    // Large images may not fit in localStorage; keep only the file name then.
    if (!write(PROOF_KEY, next)) {
      write(PROOF_KEY, { ...all, [id]: [...(all[id] ?? []), { name: proof.name, url: '' }] });
    }
  },
};
