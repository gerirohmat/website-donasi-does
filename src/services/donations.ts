import { supabase } from './supabase';
import { DONATION_REQUESTS } from '../domain/donations';
import { isMockMode } from '../lib/config';

export interface CreateDonationRequestInput {
  roomId: string;
  needId?: string;
  donorName?: string;
  amount: number;
  anonymous: boolean;
  channelId: string;
}

export const donationService = {
  create: async (input: CreateDonationRequestInput): Promise<{ data: any | null; error: Error | null }> => {
    if (isMockMode) {
      // Mock logic
      const normalizedName = input.anonymous ? null : input.donorName?.trim() || null;
      if (!input.anonymous && !normalizedName) {
        return { data: null, error: new Error('Nama donatur wajib diisi untuk donasi non-anonim') };
      }
      
      const newRequest = {
        id: `mock-${Date.now()}`,
        room_id: input.roomId,
        need_id: input.needId || null,
        donor_name: normalizedName,
        intended_amount_rupiah: input.amount,
        anonymous: input.anonymous,
        channel_id: input.channelId,
        status: 'pending'
      };
      
      DONATION_REQUESTS.push(newRequest as any);
      return { data: newRequest, error: null };
    } else {
      // Live logic
      // Publik tidak punya izin SELECT pada donation_requests (RLS melindungi donor_name),
      // jadi jangan pakai .select() setelah insert: id dibuat di sisi klien.
      const newRequest = {
        id: crypto.randomUUID(),
        room_id: input.roomId,
        need_id: input.needId || null,
        donor_name: input.anonymous ? null : input.donorName?.trim(),
        intended_amount_rupiah: input.amount,
        anonymous: input.anonymous,
        channel_id: input.channelId,
        status: 'pending'
      };
      const { error } = await supabase.from('donation_requests').insert(newRequest);

      return { data: error ? null : newRequest, error: error ? new Error(error.message) : null };
    }
  }
};
