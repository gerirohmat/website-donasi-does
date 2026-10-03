export interface DonationRequest {
  id: string;
  roomId: string;
  needId: string | null;
  donorName: string | null;
  amount: number;
  anonymous: boolean;
  channelId: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

export const DONATION_REQUESTS: DonationRequest[] = [];
