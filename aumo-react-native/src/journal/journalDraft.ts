// Satu baris form selagi diedit (sebelum dikirim ke API). accountId null berarti akun
// belum dipilih. debit/credit menyimpan STRING DIGIT MENTAH tanpa pemisah ribuan;
// format tampilan ("150.000") dihitung ulang di UI. Padanan JournalLineDraft.kt.
export type JournalLineDraft = {
  key: number;
  accountId: number | null;
  description: string;
  debit: string;
  credit: string;
};

let nextKey = 1;

export function newLine(init: Partial<Omit<JournalLineDraft, 'key'>> = {}): JournalLineDraft {
  return { key: nextKey++, accountId: null, description: '', debit: '', credit: '', ...init };
}

export const JOURNAL_TYPES = ['General', 'Adjusting'] as const;

export const amountOf = (digits: string): number => Number(digits) || 0;

// Nilai dari API (Double) menjadi string digit mentah tanpa desimal; nol menjadi kosong.
export const formatAmount = (value: number): string => (value === 0 ? '' : String(Math.round(value)));
