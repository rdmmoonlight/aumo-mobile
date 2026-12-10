import * as SecureStore from 'expo-secure-store';
import { sessionManager } from './sessionManager';

// Penyimpanan sesi terenkripsi (Android Keystore lewat expo-secure-store), dipakai
// untuk fitur "Ingat saya" dan "Masuk dengan biometrik". sessionManager (in-memori)
// tetap sumber kebenaran SELAMA app berjalan; sessionStore hanya dibaca saat
// start untuk memulihkan sesi. Padanan SessionStore.kt.
//
// Catatan keamanan: biometrik (langkah 16) hanya menjadi GERBANG ke sesi yang sudah
// tersimpan, bukan pengikat kriptografis token ke sensor biometrik.
const STORE_KEY = 'aumo_secure_session';

type StoredSession = {
  token: string;
  userId: string;
  fullName: string;
  keepSignedIn: boolean;
  biometricEnabled: boolean;
};

async function read(): Promise<StoredSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(STORE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof value.token !== 'string') return null;
    return {
      token: value.token,
      userId: value.userId ?? '',
      fullName: value.fullName ?? '',
      keepSignedIn: value.keepSignedIn === true,
      biometricEnabled: value.biometricEnabled === true,
    };
  } catch {
    // Data rusak atau tidak terbaca dianggap tidak ada sesi tersimpan.
    return null;
  }
}

export const sessionStore = {
  // Dipanggil setelah login sukses. Bila keepSignedIn false, tidak menyimpan apa pun
  // dan menghapus sisa sesi lama: sesi hanya hidup di sessionManager selama proses berjalan.
  async save(session: StoredSession): Promise<void> {
    if (!session.keepSignedIn) {
      await this.clear();
      return;
    }
    await SecureStore.setItemAsync(STORE_KEY, JSON.stringify(session));
  },

  async hasSavedSession(): Promise<boolean> {
    const session = await read();
    return session !== null && session.keepSignedIn && session.token.trim().length > 0;
  },

  async isBiometricEnabled(): Promise<boolean> {
    return (await read())?.biometricEnabled ?? false;
  },

  // Memulihkan sesi tersimpan ke sessionManager. Mengembalikan true bila berhasil.
  async restoreIntoSessionManager(): Promise<boolean> {
    const session = await read();
    if (session === null || !session.keepSignedIn || session.token.trim().length === 0) {
      return false;
    }
    sessionManager.token = session.token;
    sessionManager.userId = session.userId;
    sessionManager.fullName = session.fullName;
    return true;
  },

  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(STORE_KEY);
  },
};

export type { StoredSession };
