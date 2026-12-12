import * as FileSystem from 'expo-file-system';
import { SessionExpiredError } from '../network/sessionExpiredHandler';

// Pencatat log terpusat. Semua galat (crash, kegagalan HTTP, galat yang "ditelan"
// try/catch) ditulis ke satu berkas agar tampil di layar Crash Log. Padanan AppLogger.kt.
//
// Penulisan tidak menghambat pemanggil: baris masuk antrean dan ditulis berkelompok
// oleh satu penulis (satu rantai promise), sehingga banyak galat beruntun (mis. saat
// server Render cold start) menjadi satu penulisan berkas.
const FILE_URI = `${FileSystem.documentDirectory ?? ''}crash_log.txt`;
// Batas ukuran berkas; bila lewat, separuh bagian lama dibuang.
const MAX_CHARS = 200_000;
export const EMPTY_LOG_MESSAGE = 'Belum ada log.';

let buffer: string | null = null;
let pending: string[] = [];
let flushScheduled = false;
let chain: Promise<void> = Promise.resolve();

const pad = (value: number): string => String(value).padStart(2, '0');

function timestamp(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

// Semua operasi berkas berjalan berurutan lewat satu rantai. Kegagalan menulis log
// tidak boleh menimbulkan galat tambahan, jadi ditelan.
function enqueue(task: () => Promise<void>): Promise<void> {
  chain = chain.then(task).catch(() => undefined);
  return chain;
}

async function load(): Promise<string> {
  if (buffer === null) {
    const info = await FileSystem.getInfoAsync(FILE_URI);
    buffer = info.exists ? await FileSystem.readAsStringAsync(FILE_URI) : '';
  }
  return buffer;
}

async function flush(): Promise<void> {
  flushScheduled = false;
  if (pending.length === 0) return;
  let text = (await load()) + pending.join('');
  pending = [];
  if (text.length > MAX_CHARS) text = text.slice(Math.floor(text.length / 2));
  buffer = text;
  await FileSystem.writeAsStringAsync(FILE_URI, text);
}

function format(level: string, tag: string, message: string, error?: unknown): string {
  const trace = error instanceof Error ? `\n${error.stack ?? `${error.name}: ${error.message}`}` : error !== undefined ? `\n${String(error)}` : '';
  return `\n[${timestamp(new Date())}] ${level}/${tag}: ${message}${trace}\n`;
}

function write(level: string, tag: string, message: string, error?: unknown): Promise<void> {
  pending.push(format(level, tag, message, error));
  if (flushScheduled) return chain;
  flushScheduled = true;
  return enqueue(flush);
}

export const AppLogger = {
  info(tag: string, message: string): void {
    console.info(tag, message);
    void write('INFO', tag, message);
  },

  warn(tag: string, message: string): void {
    console.warn(tag, message);
    void write('WARN', tag, message);
  },

  // Sesi berakhir bukan bug app (sudah ditangani sessionExpiredHandler), jadi tidak dicatat.
  error(tag: string, message: string, error?: unknown): void {
    if (error instanceof SessionExpiredError) return;
    console.error(tag, message, error);
    void write('ERROR', tag, message, error);
  },

  // Khusus crash tak tertangani. Mengembalikan promise yang selesai setelah berkas
  // tertulis, supaya handler global dapat menunggunya sebelum proses dimatikan.
  fatal(tag: string, message: string, error?: unknown): Promise<void> {
    console.error(tag, message, error);
    return write('ERROR', tag, message, error);
  },

  // read() dan clear() melewati antrean yang sama supaya log yang baru dicatat sudah
  // tertulis (dan tidak muncul kembali setelah clear()).
  async read(): Promise<string> {
    await enqueue(flush);
    let text = '';
    await enqueue(async () => {
      text = await load();
    });
    return text.length > 0 ? text : EMPTY_LOG_MESSAGE;
  },

  async clear(): Promise<void> {
    await enqueue(async () => {
      pending = [];
      buffer = '';
      await FileSystem.writeAsStringAsync(FILE_URI, '');
    });
  },
};
