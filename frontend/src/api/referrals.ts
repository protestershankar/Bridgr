import { apiClient } from './client';

export interface ReferralStats {
  referralCode: string;
  totalReferrals: number;
  activeReferrals: number;
  pendingPayout: number;
  totalEarned: number;
}

export interface ReferredUser {
  id: string;
  firstName: string;
  lastName: string;
  status: 'signed_up' | 'active' | 'payout_completed';
  joinedAt: string;
}

export const referralsApi = {
  getStats: async (): Promise<ReferralStats> => {
    const { data } = await apiClient.get<ReferralStats>('/referrals/stats');
    return data;
  },

  getReferredUsers: async (): Promise<ReferredUser[]> => {
    const { data } = await apiClient.get<ReferredUser[]>('/referrals/users');
    return data;
  },

  generateCode: async (): Promise<{ referralCode: string }> => {
    const { data } = await apiClient.post<{ referralCode: string }>('/referrals/code');
    return data;
  },

  claimPayout: async (): Promise<{ success: boolean; amountClaimed: number }> => {
    const { data } = await apiClient.post<{ success: boolean; amountClaimed: number }>('/referrals/claim');
    return data;
  },
};
