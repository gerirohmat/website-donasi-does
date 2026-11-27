export type PaymentMethod = 'qris' | 'bank';
export type DonationStatus = 'pending' | 'verified' | 'rejected';

export interface PaymentChannel {
  id: string;
  method: PaymentMethod;
  name: string;
  instructions?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  qrisImageUrl?: string | null;
  /** Sample data shown in mock mode only. */
  sample?: boolean;
}

/** A donor's intent to give; money only counts once an admin verifies it. */
export interface DonationRequest {
  id: string;
  /** Fixture room id (r1–r6), shared by the map and the database via svg_area_id. */
  roomId: string;
  roomName: string;
  needId: string | null;
  needName: string | null;
  donorName: string | null;
  donorContact: string;
  anonymous: boolean;
  amount: number;
  channelId: string;
  channelName: string;
  method: PaymentMethod;
  status: DonationStatus;
  createdAt: string;
  verifiedAmount: number | null;
  verifiedAt: string | null;
  adminNote: string | null;
}

export interface DonationProof {
  name: string;
  url: string;
}

export const MIN_DONATION = 10000;
export const CONFIRMATION_NOTE = 'Progress diperbarui setelah dana dikonfirmasi admin, paling lambat 24 jam.';
