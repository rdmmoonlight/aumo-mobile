import { AppLogger } from './appLogger';

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsShape = { getGlobalHandler: () => GlobalHandler; setGlobalHandler: (handler: GlobalHandler) => void };

// Batas tunggu penulisan log crash sebelum handler bawaan dijalankan, agar app tidak
// tertahan bila penyimpanan lambat.
const FATAL_WRITE_TIMEOUT_MS = 1_500;

let installed = false;

// Padanan CrashLogHandler.kt + AumoApplication.kt: mencatat galat JavaScript yang tidak
// tertangani lewat AppLogger, lalu meneruskan ke handler bawaan React Native (layar galat
// di debug, penutupan app di release). Dipanggil satu kali saat app dimulai.
export function installCrashLogHandler(): void {
  const errorUtils = (globalThis as { ErrorUtils?: ErrorUtilsShape }).ErrorUtils;
  if (installed || !errorUtils) return;
  installed = true;

  const previous = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error, isFatal) => {
    const label = isFatal ? 'Uncaught exception (fatal)' : 'Uncaught exception';
    const written = AppLogger.fatal('CRASH', label, error);
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, FATAL_WRITE_TIMEOUT_MS));
    Promise.race([written, timeout]).finally(() => previous?.(error, isFatal));
  });
}
