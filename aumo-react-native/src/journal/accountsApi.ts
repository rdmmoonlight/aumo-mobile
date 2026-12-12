import { apiClient } from '../network/apiClient';

// Daftar akun untuk pilihan akun di form jurnal. Modul Chart of Accounts belum dibuat;
// tipe dan pemanggilan ini dipindahkan ke coa/ saat modul itu ada (lihat Fase G).
export type Account = {
  id: number;
  referenceNumber: number;
  accountName: string;
  type: string;
  role: string;
  isActive: boolean;
  balance: number;
};

export type AccountsResponse = {
  success: boolean;
  selectedPeriodName: string | null;
  accounts: Account[] | null;
  message?: string | null;
};

export const accountsApi = {
  list: () => apiClient.get('/api/v1/chart-of-accounts'),
};
