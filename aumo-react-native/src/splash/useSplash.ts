import { useEffect } from 'react';
import { authenticateBiometric, isBiometricAvailable } from '../auth/biometric';
import { sessionStore } from '../network/sessionStore';
import { appUpdateService } from '../update/appUpdateService';

// Padanan SplashActivity.kt. Durasi splash 1200 ms, lalu cek sesi tersimpan:
// - Ada sesi + biometrik AKTIF -> minta biometrik dulu, sukses baru ke Home. Batal atau
//   gagal -> ke Login; sesi tersimpan TIDAK dihapus agar dapat dicoba lagi dari tombol
//   biometrik di layar Login.
// - Ada sesi + "Ingat saya" saja (tanpa biometrik) -> langsung ke Home.
// - Tidak ada sesi tersimpan -> ke Login.
const SPLASH_DURATION_MS = 1200;

export type SplashDestination = 'Home' | 'Login';

async function decideDestination(): Promise<SplashDestination> {
  if (!(await sessionStore.hasSavedSession())) return 'Login';

  if ((await sessionStore.isBiometricEnabled()) && (await isBiometricAvailable())) {
    const result = await authenticateBiometric('Masuk ke AumoFinance');
    if (!result.success) return 'Login';
  }

  // Token dimuat balik ke sessionManager; tidak perlu langkah tambahan sebelum
  // request pertama dari Home.
  return (await sessionStore.restoreIntoSessionManager()) ? 'Home' : 'Login';
}

export function useSplash(onDone: (destination: SplashDestination) => void): void {
  useEffect(() => {
    let cancelled = false;
    // Cek pembaruan senyap, tidak menahan Splash (padanan SplashActivity.kt).
    appUpdateService.checkForUpdateSilently().catch(() => undefined);
    (async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, SPLASH_DURATION_MS));
      const destination = await decideDestination().catch((): SplashDestination => 'Login');
      if (!cancelled) onDone(destination);
    })();
    return () => {
      cancelled = true;
    };
    // Sekali saat layar dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
