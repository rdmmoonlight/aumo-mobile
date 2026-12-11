import { apiClient } from '../network/apiClient';

export type CashAccountEntry = { accountId: number; referenceNumber: number; accountName: string; balance: number };

export type DashboardSummary = {
  success: boolean;
  hasPeriodSelected: boolean;
  selectedPeriodName: string | null;
  isPeriodClosed: boolean;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  cashAccounts: CashAccountEntry[];
  totalCashOnHand: number;
  bankAccounts: CashAccountEntry[];
  totalBankBalance: number;
};

export const dashboardApi = {
  // Tidak menerima periodId: otomatis mengikuti periode yang sedang dipilih pengguna
  // (lihat SelectedPeriodHelper di backend).
  getSummary: () => apiClient.get('/api/v1/dashboard'),
};
