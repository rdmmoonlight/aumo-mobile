import { apiClient } from '../../network/apiClient';

export type AccountAmount = { referenceNumber: number; accountName: string; amount: number };

type PeriodHeader = { success: boolean; hasPeriodSelected: boolean; selectedPeriodName: string | null };

export type IncomeStatementReport = PeriodHeader & {
  asOfDate: string | null;
  revenueAccounts: AccountAmount[];
  totalRevenue: number;
  expenseAccounts: AccountAmount[];
  totalExpenses: number;
  operatingIncome: number;
  otherIncomeAccounts: AccountAmount[];
  otherExpenseAccounts: AccountAmount[];
  totalOtherIncome: number;
  totalOtherExpenses: number;
  netIncome: number;
};

export type RetainedEarningsReport = PeriodHeader & {
  beginningRetainedEarnings: number;
  netIncome: number;
  dividendsOrDraws: number;
  endingRetainedEarnings: number;
};

// accountId di baris Neraca SELALU 0 (backend belum mengirim id akun sungguhan);
// jangan dipakai sebagai kunci navigasi atau edit.
export type FinancialPositionLine = { accountId: number; referenceNumber: number; accountName: string; amount: number };

export type FinancialPositionReport = PeriodHeader & {
  assetAccounts: FinancialPositionLine[];
  totalAssets: number;
  liabilityAccounts: FinancialPositionLine[];
  totalLiabilities: number;
  equityAccounts: FinancialPositionLine[];
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
};

export type CashFlowLine = { description: string; amount: number };

export type CashFlowReport = PeriodHeader & {
  operatingActivities: CashFlowLine[];
  netCashFromOperating: number;
  investingActivities: CashFlowLine[];
  netCashFromInvesting: number;
  financingActivities: CashFlowLine[];
  netCashFromFinancing: number;
  netChangeInCash: number;
  beginningCash: number;
  endingCash: number;
};

export type ClosingJournalLine = { referenceNumber: number; accountName: string; debit: number; credit: number };
export type ClosingJournalGroup = { description: string; lines: ClosingJournalLine[]; totalDebit: number; totalCredit: number };
export type ClosingJournalData = { netIncome: number; retainedEarningsAccountName: string; groups: ClosingJournalGroup[] };

export type ClosingJournalReport = PeriodHeader & {
  isPeriodClosed?: boolean | null;
  closingJournal: ClosingJournalData | null;
};

export const financialsApi = {
  getIncomeStatement: () => apiClient.get('/api/v1/reports/income-statement'),
  getRetainedEarnings: () => apiClient.get('/api/v1/reports/retained-earnings'),
  // isPostClosing: Neraca versi pasca-penutupan, dipisahkan sebagai query.
  getFinancialPosition: (isPostClosing = false) =>
    apiClient.get('/api/v1/reports/statement-of-financial-position', { isPostClosing }),
  getCashFlow: () => apiClient.get('/api/v1/reports/statement-of-cash-flow'),
  // Hanya baca: dihitung dari Neraca Saldo, TIDAK ADA entri Closing yang tersimpan.
  // Endpoint berada di bawah route "/reports/journals", bukan "closing-journal".
  getClosingJournal: () => apiClient.get('/api/v1/reports/journals/closing'),
};
