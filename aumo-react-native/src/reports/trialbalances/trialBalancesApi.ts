import { apiClient } from '../../network/apiClient';

export type TrialBalancesRow = {
  // Backend mengirim accountId sebagai Guid (string) dan nomor akun sebagai string.
  accountId: string;
  referenceNumber: string;
  accountName: string;
  type: string;
  role: string;
  normalBalanceIsDebit: boolean;
  netBalance: number;
  debit: number;
  credit: number;
};

export type TrialBalancesReport = {
  success: boolean;
  hasPeriodSelected: boolean;
  selectedPeriodName: string | null;
  // Tidak selalu dikirim backend.
  isPeriodClosed?: boolean | null;
  reportTitle: string;
  type: string;
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
  rows: TrialBalancesRow[];
};

// "unadjusted" (hanya General), "adjusted" (General + Adjusting), atau "post-closing"
// (Retained Earnings sudah memuat efek Closing, walau jurnal penutup tidak tersimpan).
export type TrialBalanceType = 'unadjusted' | 'adjusted' | 'post-closing';

export const trialBalancesApi = {
  get: (type: TrialBalanceType) => apiClient.get('/api/v1/reports/trial-balances', { type }),
};
