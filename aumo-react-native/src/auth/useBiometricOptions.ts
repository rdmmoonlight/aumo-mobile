import { useEffect, useState } from 'react';
import { isBiometricAvailable } from './biometric';
import { sessionStore } from '../network/sessionStore';

// Padanan blok awal LoginActivity.onCreate. Bila biometrik sudah aktif dan ada sesi
// tersimpan, tampilkan tombol "Masuk dengan biometrik"; bila belum, tampilkan checkbox
// aktivasi (hanya relevan saat setup pertama). Keduanya tersembunyi sampai hasil siap
// dan bila perangkat tidak mendukung biometrik.
export function useBiometricOptions() {
  const [options, setOptions] = useState({ showSetupCheckbox: false, showLoginButton: false });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const available = await isBiometricAvailable();
      const alreadyEnabled = available && (await sessionStore.isBiometricEnabled()) && (await sessionStore.hasSavedSession());
      if (cancelled) return;
      setOptions({ showSetupCheckbox: available && !alreadyEnabled, showLoginButton: available && alreadyEnabled });
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return options;
}
