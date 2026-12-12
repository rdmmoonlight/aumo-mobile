import { AppLogger } from '../../crashlog/appLogger';
import { apiClient } from '../../network/apiClient';
import { safeBody } from '../../network/safeBody';
import { SessionExpiredError } from '../../network/sessionExpiredHandler';

export type JournalReportLine = {
  id: number;
  accountId: number;
  accountName: string;
  referenceNumber: number;
  lineDescription: string | null;
  debit: number;
  credit: number;
  lineOrder: number;
};

export type JournalReportEntry = {
  id: number;
  transactionNumber: string;
  journalType: string;
  entryDate: string;
  createdAt: string;
  updatedAt: string | null;
  // Bisa null: pada respons galat backend hanya mengirim success + message.
  lines: JournalReportLine[] | null;
};

export type JournalReportResponse = {
  success: boolean;
  hasPeriodSelected: boolean | null;
  selectedPeriodName: string | null;
  isPeriodClosed: boolean;
  entries: JournalReportEntry[] | null;
  message?: string | null;
};

// General, Adjusting, dan Reversing memakai bentuk respons yang sama, dan backend
// mengelompokkannya di bawah satu route "/api/v1/reports/journals". Endpoint
// Reversing belum dipastikan ada di backend (lihat Fase G).
export const journalsReportApi = {
  getGeneral: () => apiClient.get('/api/v1/reports/journals/general'),
  getAdjusting: () => apiClient.get('/api/v1/reports/journals/adjusting'),
  getReversing: () => apiClient.get('/api/v1/reports/journals/reversing'),
};

export type JournalLoadResult =
  | { ok: true; body: JournalReportResponse }
  | { ok: false; message: string };

// Memuat satu laporan jurnal. Mengembalikan null bila sesi berakhir (sudah ditangani
// sessionExpiredHandler, pemanggil berhenti tanpa pesan).
export async function loadJournalReport(call: () => Promise<Response>): Promise<JournalLoadResult | null> {
  try {
    const response = await call();
    let body: JournalReportResponse | null = null;
    try {
      body = await safeBody<JournalReportResponse>(response);
    } catch {
      body = null;
    }
    if (!response.ok || body === null || !body.success) {
      const message = body?.message?.trim();
      return { ok: false, message: message ? message : `Failed to load journal (${response.status}).` };
    }
    return { ok: true, body };
  } catch (error) {
    if (error instanceof SessionExpiredError) return null;
    AppLogger.error('JournalReportViewModel', 'Error tertangkap', error);
    return { ok: false, message: error instanceof Error && error.message ? error.message : 'Connection failed.' };
  }
}
