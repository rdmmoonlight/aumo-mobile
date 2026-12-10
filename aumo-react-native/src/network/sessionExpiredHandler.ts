import { sessionManager } from './sessionManager';
import { sessionStore } from './sessionStore';

// Dilempar apiClient saat server membalas 401 di endpoint yang butuh login. Bukan
// turunan ApiError: pemanggil harus berhenti tanpa memproses body kosong, dan pencatat
// galat mengabaikannya (bukan bug app). Padanan SessionExpiredException di Kotlin.
export class SessionExpiredError extends Error {
  constructor() {
    super(SESSION_EXPIRED_MESSAGE);
    this.name = 'SessionExpiredError';
  }
}

export const SESSION_EXPIRED_MESSAGE = 'Sesi Anda telah berakhir. Silakan masuk kembali.';

// Satu-satunya endpoint yang boleh membalas 401 tanpa berarti sesi habis (kredensial
// salah); ditangani sendiri oleh layar Login.
const LOGIN_PATH = '/api/v1/auth/login';

type ExpiredListener = (message: string) => void;
let listener: ExpiredListener | null = null;

export const sessionExpiredHandler = {
  // Didaftarkan navigasi (Fase E): mengarahkan ke Login dengan menghapus riwayat layar
  // dan menampilkan pesan. Padanan Intent CLEAR_TASK ke LoginActivity.
  setListener(next: ExpiredListener | null): void {
    listener = next;
  },

  isSessionExpiry(status: number, path: string): boolean {
    return status === 401 && path !== LOGIN_PATH;
  },

  // Beberapa request paralel bisa menerima 401 bersamaan; hanya yang pertama (saat
  // token masih ada) yang membersihkan sesi dan mengarahkan ke Login. Bagian
  // pemeriksaan-lalu-hapus berjalan sinkron, sehingga request lain melihat sesi
  // sudah kosong dan tidak melakukan apa pun (single flight).
  handle(): void {
    if (!sessionManager.isLoggedIn()) return;
    sessionManager.clear();

    // Hapus juga sesi terenkripsi, kalau tidak Splash akan memulihkan token yang sama
    // (sudah tidak valid) pada peluncuran berikutnya.
    sessionStore.clear().catch(() => {
      // Gagal menghapus penyimpanan tidak boleh menghalangi pengguna kembali ke Login.
    });
    listener?.(SESSION_EXPIRED_MESSAGE);
  },
};
