import { useCallback, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { authApi, type LoginResponse } from './authApi';
import { AppLogger } from '../crashlog/appLogger';
import { ApiError } from '../network/apiClient';
import { safeBody } from '../network/safeBody';
import { sessionManager } from '../network/sessionManager';
import { sessionStore } from '../network/sessionStore';

export type LoginState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string };

// Padanan LoginViewModel.kt. onSuccess dipanggil setelah sesi tersimpan di
// sessionManager (dan sessionStore bila diminta).
export function useLogin(onSuccess: () => void) {
  const [state, setState] = useState<LoginState>({ status: 'idle' });
  const inFlight = useRef(false);

  const login = useCallback(
    async (email: string, password: string, keepSignedIn: boolean, enableBiometric: boolean) => {
      // Satu request per waktu: ketukan ganda tidak mengirim login dua kali.
      if (inFlight.current) return;
      inFlight.current = true;
      setState({ status: 'loading' });

      // Biometrik hanya masuk akal bila sesi disimpan: bila pengguna mencentang biometrik
      // tanpa "Ingat saya", keduanya dianggap diminta (tanpa sesi tersimpan tidak ada
      // yang bisa dibuka biometrik).
      const shouldKeepSignedIn = keepSignedIn || enableBiometric;
      try {
        const response = await authApi.login({
          email,
          password,
          rememberMe: shouldKeepSignedIn,
          isMobileClient: true,
          operatingSystem: Platform.OS === 'ios' ? 'iOS' : 'Android',
        });
        const body = await safeBody<LoginResponse>(response);
        const { token, userId, fullName } = body;
        if (response.ok && body.success && token && userId && fullName) {
          sessionManager.token = token;
          sessionManager.userId = userId;
          sessionManager.fullName = fullName;
          // Gagal menyimpan ke penyimpanan terenkripsi tidak boleh menggagalkan login:
          // pengguna sudah terautentikasi dan sesi aktif di memori.
          await sessionStore
            .save({ token, userId, fullName, keepSignedIn: shouldKeepSignedIn, biometricEnabled: enableBiometric })
            .catch(() => undefined);
          setState({ status: 'idle' });
          onSuccess();
        } else {
          const message = body.message?.trim() ? body.message : `Login gagal (${response.status})`;
          setState({ status: 'error', message });
        }
      } catch (error) {
        AppLogger.error('useLogin', 'Error tertangkap', error);
        setState({ status: 'error', message: error instanceof ApiError ? error.message : 'Koneksi gagal' });
      } finally {
        inFlight.current = false;
      }
    },
    [onSuccess],
  );

  return { state, login };
}
