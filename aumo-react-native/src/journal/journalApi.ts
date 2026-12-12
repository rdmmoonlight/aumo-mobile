import { apiClient } from '../network/apiClient';

export type JournalLine = {
  accountId: number;
  lineDescription: string | null;
  debit: number;
  credit: number;
  lineOrder: number;
};

// JournalType hanya "General" atau "Adjusting". Closing tidak pernah disimpan sebagai entri.
export type CreateJournalEntryRequest = { journalType: string; entryDate: string; createdAt: string; lines: JournalLine[] };
export type UpdateJournalEntryRequest = { journalType: string; entryDate: string; updatedAt: string; lines: JournalLine[] };

// Entri sumber ditunjuk lewat rute dan tidak diubah; body hanya membawa entri koreksi BARU.
// Nomor transaksi (awalan CE) dan keterangan baris disusun oleh backend.
export type CreateCorrectingEntryRequest = { entryDate: string; reason: string; lines: JournalLine[] };

export type JournalEntryDetailLine = {
  id: number;
  accountId: number;
  lineDescription: string | null;
  debit: number;
  credit: number;
  lineOrder: number;
};

export type JournalEntryDetail = {
  id: number;
  transactionNumber: string;
  journalType: string;
  entryDate: string;
  createdAt: string;
  updatedAt: string | null;
  isLocked: boolean;
  lines: JournalEntryDetailLine[];
};

export type JournalEntryDetailResponse = { success: boolean; entry: JournalEntryDetail | null };
export type CreateJournalEntryResponse = { success: boolean; message: string; entryId: number | null; transactionNumber: string | null };
export type SimpleApiResponse = { success: boolean; message: string };
export type NextTransactionNumberResponse = { success: boolean; transactionNumber: string };

export const journalApi = {
  getById: (id: number) => apiClient.get(`/api/v1/journal-entry/${id}`),
  create: (request: CreateJournalEntryRequest) => apiClient.post('/api/v1/journal-entry/create', request),
  createCorrecting: (sourceId: number, request: CreateCorrectingEntryRequest) =>
    apiClient.post(`/api/v1/journal-entry/${sourceId}/correcting-entry`, request),
  update: (id: number, request: UpdateJournalEntryRequest) => apiClient.put(`/api/v1/journal-entry/edit/${id}`, request),
  nextTransactionNumber: (journalType: string, entryDate: string) =>
    apiClient.get('/api/v1/journal-entry/next-transaction-number', { journalType, entryDate }),
};
