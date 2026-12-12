import { AppLogger } from '../../crashlog/appLogger';
import { apiClient } from '../../network/apiClient';
import { safeBody } from '../../network/safeBody';
import { SessionExpiredError } from '../../network/sessionExpiredHandler';

// Bentuk respons asli backend (GeneralLedgersController), sudah dikelompokkan per akun.
// Aplikasi hanya membaca dan menampilkan.
export type LedgerLine = {
  journalEntryId: number;
  entryDate: string;
  transactionNumber: string | null;
  description: string | null;
  debit: number;
  credit: number;
  runningBalance: number;
};

export type LedgerAccount = {
  accountId: number;
  referenceNumber: number;
  accountName: string | null;
  accountType: string | null;
  beginningBalance: number;
  endingBalance: number;
  lines: LedgerLine[] | null;
};

export type LedgerResponse = {
  success: boolean;
  hasPeriodSelected: boolean;
  selectedPeriodName: string | null;
  isTemporary: boolean;
  netIncomeBeforeClosing: number | null;
  accounts: LedgerAccount[] | null;
};

export type LedgerResult = { ok: true; report: LedgerResponse } | { ok: false; message: string };

// Route backend memakai bentuk jamak: /reports/general-ledgers/...
const getLedger = (isTemporary: boolean) =>
  apiClient.get(`/api/v1/reports/general-ledgers/${isTemporary ? 'temporary' : 'permanent'}`);

export const ledgersApi = {
  // Melempar SessionExpiredError bila sesi berakhir; pemanggil berhenti tanpa pesan.
  async load(isTemporary: boolean): Promise<LedgerResult> {
    try {
      const response = await getLedger(isTemporary);
      let body: LedgerResponse | null = null;
      try {
        body = await safeBody<LedgerResponse>(response);
      } catch {
        body = null;
      }
      // 404 + hasPeriodSelected=false: belum ada periode dipilih.
      if (body !== null && response.status === 404 && !body.hasPeriodSelected) {
        return { ok: true, report: { success: true, hasPeriodSelected: false, selectedPeriodName: null, isTemporary, netIncomeBeforeClosing: null, accounts: [] } };
      }
      if (!response.ok || body === null) {
        return { ok: false, message: `Gagal memuat buku besar (${response.status}).` };
      }
      return { ok: true, report: body };
    } catch (error) {
      if (error instanceof SessionExpiredError) throw error;
      AppLogger.error('LedgersApi', 'Error tertangkap', error);
      return { ok: false, message: 'Tidak dapat terhubung ke server.' };
    }
  },
};
