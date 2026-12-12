import { apiClient } from '../../network/apiClient';

export type WorksheetRow = {
  accountId: number;
  referenceNumber: number;
  accountName: string;
  tbDebit: number;
  tbCredit: number;
  adjDebit: number;
  adjCredit: number;
  adjTbDebit: number;
  adjTbCredit: number;
  isDebit: number;
  isCredit: number;
  bsDebit: number;
  bsCredit: number;
};

export type WorksheetTotals = Omit<WorksheetRow, 'accountId' | 'referenceNumber' | 'accountName'> & { netIncome: number };

export type WorksheetReport = {
  success: boolean;
  hasPeriodSelected: boolean;
  selectedPeriodName: string | null;
  rows: WorksheetRow[];
  totals: WorksheetTotals | null;
};

export const worksheetApi = {
  get: () => apiClient.get('/api/v1/reports/worksheet'),
};
