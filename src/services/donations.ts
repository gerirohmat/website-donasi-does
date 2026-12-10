import { MIN_DONATION, type DonationProof, type DonationRequest, type PaymentChannel, type PaymentMethod } from '../domain/donations';
import { ROOMS } from '../domain/rooms';
import { isMockMode } from '../lib/config';
import type { Catalog } from './catalog';
import { mockStore, notifyDonationsChanged } from './mock-store';
import { supabase } from './supabase';

export interface CreateDonationInput {
  roomId: string;
  needId: string | null;
  donorName: string;
  donorContact: string;
  anonymous: boolean;
  amount: number;
  channel: PaymentChannel;
}

const PROOF_BUCKET = 'donation-proofs';
const ASSET_BUCKET = 'payment-assets';

const SAMPLE_CHANNELS: PaymentChannel[] = [
  { id: 'mock-qris', method: 'qris', name: 'QRIS Yayasan DOES (contoh)', instructions: 'Scan dengan aplikasi bank atau e-wallet apa pun.', sample: true },
  { id: 'mock-bank', method: 'bank', name: 'Transfer Bank (contoh)', bankName: 'Bank Syariah Indonesia', accountNumber: '7000000000', accountHolder: 'Yayasan DOES University', sample: true },
];

export const CONTACT_PATTERN = /^(\+?62|0)8\d{7,12}$|^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateDonation(input: Omit<CreateDonationInput, 'channel'> & { channel: PaymentChannel | null }) {
  const errors: Partial<Record<'roomId' | 'donorName' | 'donorContact' | 'amount' | 'channel', string>> = {};
  if (!ROOMS.some((room) => room.id === input.roomId)) errors.roomId = 'Pilih ruangan tujuan donasi.';
  if (!input.anonymous && !input.donorName.trim()) errors.donorName = 'Nama wajib diisi, atau pilih donasi anonim.';
  if (!CONTACT_PATTERN.test(input.donorContact.replace(/[\s-]/g, ''))) errors.donorContact = 'Masukkan nomor WhatsApp (08…) atau email yang valid.';
  if (!Number.isInteger(input.amount) || input.amount < MIN_DONATION) errors.amount = `Nominal minimal Rp${MIN_DONATION.toLocaleString('id-ID')}.`;
  if (!input.channel) errors.channel = 'Pilih metode pembayaran.';
  return errors;
}

function toMethod(jenis: string): PaymentMethod | null {
  const value = jenis.toLowerCase();
  if (value.includes('qris')) return 'qris';
  if (value.includes('bank') || value.includes('transfer')) return 'bank';
  return null;
}

async function listChannels(): Promise<PaymentChannel[]> {
  if (isMockMode) return SAMPLE_CHANNELS;
  const { data, error } = await supabase
    .from('payment_channels')
    .select('id, jenis, nama, instruksi, bank_name, account_number, account_holder, qris_image_path')
    .eq('aktif', true)
    .eq('publication_status', 'published')
    .order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).flatMap((row) => {
    const method = toMethod(row.jenis);
    if (!method) return [];
    return [{
      id: row.id, method, name: row.nama, instructions: row.instruksi,
      bankName: row.bank_name, accountNumber: row.account_number, accountHolder: row.account_holder,
      qrisImageUrl: row.qris_image_path ? supabase.storage.from(ASSET_BUCKET).getPublicUrl(row.qris_image_path).data.publicUrl : null,
    }];
  });
}

async function create(input: CreateDonationInput, catalog: Catalog): Promise<DonationRequest> {
  const room = ROOMS.find((item) => item.id === input.roomId);
  const need = catalog[input.roomId]?.needs.find((item) => item.id === input.needId) ?? null;
  const request: DonationRequest = {
    id: isMockMode ? `mock-${crypto.randomUUID()}` : crypto.randomUUID(),
    roomId: input.roomId,
    roomName: room?.name ?? '',
    needId: need?.id ?? null,
    needName: need?.name ?? null,
    // Anonim hanya menyembunyikan nama dari publik; pengurus tetap melihatnya bila diisi.
    donorName: input.donorName.trim() || null,
    donorContact: input.donorContact.trim(),
    anonymous: input.anonymous,
    amount: input.amount,
    channelId: input.channel.id,
    channelName: input.channel.name,
    method: input.channel.method,
    status: 'pending',
    createdAt: new Date().toISOString(),
    verifiedAmount: null,
    verifiedAt: null,
    adminNote: null,
  };

  if (isMockMode) {
    mockStore.saveRequests([request, ...mockStore.requests()]);
  } else {
    const dbRoom = catalog[input.roomId]?.dbId;
    if (!dbRoom) throw new Error('Ruangan ini belum tersedia untuk donasi. Silakan coba ruangan lain.');
    // Publik tidak punya izin SELECT pada donation_requests, jadi id dibuat di klien dan tanpa .select().
    const { error } = await supabase.from('donation_requests').insert({
      id: request.id,
      room_id: dbRoom,
      need_id: request.needId,
      donor_name: request.donorName,
      donor_contact: request.donorContact,
      anonymous: request.anonymous,
      intended_amount_rupiah: request.amount,
      channel_id: request.channelId,
      status: 'pending',
    });
    if (error) throw new Error(error.message);
  }
  notifyDonationsChanged();
  return request;
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;

async function uploadProof(requestId: string, file: File) {
  if (!PROOF_TYPES.includes(file.type)) throw new Error('Format bukti harus JPG, PNG, WEBP, atau PDF.');
  if (file.size > MAX_PROOF_BYTES) throw new Error('Ukuran bukti maksimal 5 MB.');
  if (isMockMode) {
    mockStore.addProof(requestId, { name: file.name, url: await readAsDataUrl(file) });
    notifyDonationsChanged();
    return;
  }
  const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(-80);
  const { error } = await supabase.storage.from(PROOF_BUCKET).upload(`${requestId}/${Date.now()}-${safeName}`, file, { contentType: file.type });
  if (error) throw new Error(error.message);
}

// ---- Admin --------------------------------------------------------------------

async function listRequests(): Promise<DonationRequest[]> {
  if (isMockMode) return mockStore.requests();
  const { data, error } = await supabase
    .from('donation_requests')
    .select('id, need_id, donor_name, donor_contact, anonymous, intended_amount_rupiah, channel_id, status, created_at, verified_amount_rupiah, verified_at, admin_note, rooms(nama, svg_area_id), needs(nama), payment_channels(nama, jenis)')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row: any) => ({
    id: row.id,
    roomId: ROOMS.find((room) => room.svgAreaId === row.rooms?.svg_area_id)?.id ?? '',
    roomName: row.rooms?.nama ?? '—',
    needId: row.need_id,
    needName: row.needs?.nama ?? null,
    donorName: row.donor_name,
    donorContact: row.donor_contact ?? '',
    anonymous: !!row.anonymous,
    amount: row.intended_amount_rupiah,
    channelId: row.channel_id,
    channelName: row.payment_channels?.nama ?? '—',
    method: toMethod(row.payment_channels?.jenis ?? '') ?? 'bank',
    status: row.status,
    createdAt: row.created_at,
    verifiedAmount: row.verified_amount_rupiah,
    verifiedAt: row.verified_at,
    adminNote: row.admin_note,
  }));
}

async function listProofs(requestId: string): Promise<DonationProof[]> {
  if (isMockMode) return mockStore.proofs(requestId);
  const bucket = supabase.storage.from(PROOF_BUCKET);
  const { data, error } = await bucket.list(requestId);
  if (error) throw new Error(error.message);
  const files = (data ?? []).filter((file) => file.name !== '.emptyFolderPlaceholder');
  if (files.length === 0) return [];
  const signed = await bucket.createSignedUrls(files.map((file) => `${requestId}/${file.name}`), 600);
  if (signed.error) throw new Error(signed.error.message);
  return signed.data.map((item, index) => ({ name: files[index].name.replace(/^\d+-/, ''), url: item.signedUrl ?? '' }));
}

function updateMock(id: string, patch: Partial<DonationRequest>) {
  const requests = mockStore.requests();
  const current = requests.find((request) => request.id === id);
  if (!current || current.status !== 'pending') throw new Error('Permintaan donasi tidak ditemukan atau sudah diproses.');
  mockStore.saveRequests(requests.map((request) => (request.id === id ? { ...request, ...patch } : request)));
}

async function verify(id: string, amount: number, note: string) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Nominal diterima harus angka bulat positif.');
  if (isMockMode) {
    updateMock(id, { status: 'verified', verifiedAmount: amount, verifiedAt: new Date().toISOString(), adminNote: note || null });
  } else {
    const { error } = await supabase.rpc('verify_donation_request', { p_request: id, p_amount: amount, p_note: note || null });
    if (error) throw new Error(error.message);
  }
  notifyDonationsChanged();
}

async function reject(id: string, note: string) {
  if (!note.trim()) throw new Error('Alasan penolakan wajib diisi.');
  if (isMockMode) {
    updateMock(id, { status: 'rejected', verifiedAt: new Date().toISOString(), adminNote: note.trim() });
  } else {
    const { error } = await supabase.rpc('reject_donation_request', { p_request: id, p_note: note.trim() });
    if (error) throw new Error(error.message);
  }
  notifyDonationsChanged();
}

export const donationService = { listChannels, create, uploadProof, listRequests, listProofs, verify, reject };
