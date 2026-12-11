import * as LocalAuthentication from 'expo-local-authentication';
import { sessionStore } from '../network/sessionStore';
import { sessionManager } from '../network/sessionManager';

// Padanan BiometricHelper.kt. expo-local-authentication tidak punya subtitle prompt,
// jadi hanya judul yang dikirim. Biometrik hanya menjadi GERBANG ke sesi yang sudah
// tersimpan di sessionStore (lihat catatan keamanan di sessionStore.ts), bukan
// pengikat kriptografis token ke sensor.
//
// biometricsSecurityLevel 'weak' = BIOMETRIC_WEAK pada Kotlin: cukup untuk gerbang
// non-kriptografis dan mendukung sensor sidik jari/wajah yang lebih luas.
// cancelled true bila pengguna sendiri membatalkan (tidak perlu ditampilkan sebagai galat).
export type BiometricResult = { success: true } | { success: false; cancelled: boolean; message: string };

const CANCEL_CODES: string[] = ['user_cancel', 'app_cancel', 'system_cancel'];

export async function isBiometricAvailable(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    return await LocalAuthentication.isEnrolledAsync();
  } catch {
    return false;
  }
}

export async function authenticateBiometric(title: string): Promise<BiometricResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: title,
      cancelLabel: 'Gunakan Password',
      // Tanpa fallback PIN/pola perangkat: jalur cadangan adalah login dengan kata sandi.
      disableDeviceFallback: true,
      biometricsSecurityLevel: 'weak',
    });
    if (result.success) return { success: true };
    // Sidik jari/wajah tidak cocok ditangani prompt sistem (pengguna dapat mencoba
    // lagi); yang sampai ke sini adalah galat akhir atau pembatalan pengguna.
    const cancelled = CANCEL_CODES.includes(result.error);
    return { success: false, cancelled, message: cancelled ? '' : 'Verifikasi biometrik gagal. Silakan coba lagi.' };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Verifikasi biometrik gagal.';
    return { success: false, cancelled: false, message };
  }
}

// Alur "Masuk dengan biometrik" (padanan SplashActivity.kt): bila biometrik aktif dan
// tersedia, minta verifikasi lalu pulihkan sesi tersimpan ke sessionManager.
// Mengembalikan true bila sesi berhasil dipulihkan; false berarti arahkan ke Login.
export async function restoreSessionWithBiometric(): Promise<boolean> {
  if (!(await sessionStore.isBiometricEnabled())) return false;
  if (!(await isBiometricAvailable())) return false;

  const result = await authenticateBiometric('Masuk ke AumoFinance');
  if (!result.success) return false;

  return (await sessionStore.restoreIntoSessionManager()) && sessionManager.isLoggedIn();
}
