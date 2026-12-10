export { cn } from "cn"

export const formatRupiah = (value: number) => `Rp${Math.round(value).toLocaleString('id-ID')}`;

/** Whole percent, clamped to 0–100; 0 when there is no target. */
export const percentOf = (collected: number, target: number) =>
  target > 0 ? Math.min(100, Math.max(0, Math.floor((collected / target) * 100))) : 0;

/** Short public reference for a donation id. */
export const donationReference = (id: string) => id.replace(/^mock-/, '').replace(/-/g, '').slice(0, 8).toUpperCase();
