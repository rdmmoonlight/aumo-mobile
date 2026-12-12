// Format tanggal untuk laporan dan form jurnal. Padanan SimpleDateFormat berlokal
// Indonesia di Kotlin. Ditulis manual (bukan Intl) agar hasilnya sama di semua perangkat.
const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})/;
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/;

const pad = (value: number): string => String(value).padStart(2, '0');

// Bagian tanggal dari string ISO, mis. "2026-09-15T00:00:00" menjadi "2026-09-15".
export function datePart(raw: string): string {
  return raw.split('T')[0];
}

// "dd MMMM yyyy", mis. "15 September 2026". Nilai tak dikenali dikembalikan apa adanya.
export function formatLongDate(raw: string): string {
  const match = DATE_ONLY.exec(raw);
  if (!match) return raw;
  return `${match[3]} ${MONTHS_LONG[Number(match[2]) - 1] ?? match[2]} ${match[1]}`;
}

// "dd MMM yyyy", mis. "15 Sep 2026". Bila bukan tanggal, kembalikan bagian sebelum "T".
export function formatShortDate(raw: string): string {
  const match = DATE_ONLY.exec(raw);
  if (!match) return datePart(raw);
  return `${match[3]} ${MONTHS_SHORT[Number(match[2]) - 1] ?? match[2]} ${match[1]}`;
}

export function formatShortDateOf(date: Date): string {
  return `${pad(date.getDate())} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

// "dd/MM" dari 10 karakter pertama ISO (yyyy-MM-dd).
export function formatDayMonth(iso: string): string {
  if (iso.length >= 10 && iso[4] === '-' && iso[7] === '-') {
    return `${iso.substring(8, 10)}/${iso.substring(5, 7)}`;
  }
  return iso;
}

// "dd/MM HH:mm" dari waktu ISO; pecahan detik dibuang, tanggal saja dianggap 00:00.
export function formatTimestamp(raw: string): string {
  let normalized = raw.split('.')[0];
  if (normalized.length === 10) normalized = `${normalized}T00:00:00`;
  const match = DATE_TIME.exec(normalized);
  if (!match) return raw;
  return `${match[3]}/${match[2]} ${match[4]}:${match[5]}`;
}

// Date zona lokal dari ISO tanpa zona ("yyyy-MM-ddTHH:mm:ss"); null bila tidak valid.
export function parseIsoLocal(raw: string): Date | null {
  const normalized = raw.split('.')[0];
  const match = DATE_TIME.exec(normalized.length === 10 ? `${normalized}T00:00:00` : normalized);
  if (!match) return null;
  const [, y, mo, d, h, mi, s] = match.map(Number);
  return new Date(y, mo - 1, d, h, mi, s);
}

// "yyyy-MM-ddT00:00:00" (tanggal lokal, tanpa konversi UTC), untuk entryDate ke backend.
export function toDateOnlyIso(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`;
}

// "yyyy-MM-ddTHH:mm:ss" waktu lokal saat ini, untuk createdAt/updatedAt.
export function toDateTimeIso(date: Date): string {
  return `${toDateOnlyIso(date).slice(0, 10)}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
