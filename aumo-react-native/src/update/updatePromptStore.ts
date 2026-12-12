import { useSyncExternalStore } from 'react';

export type AvailableUpdate = { version: string; apkUrl: string };

// Penyimpan kecil untuk tawaran pembaruan: service mengisi, UpdatePromptHost menampilkan
// dialognya. Pola sama dengan antrean snackbar. Satu tawaran per versi per proses, supaya
// "Nanti" tidak memunculkan dialog yang sama lagi.
let current: AvailableUpdate | null = null;
let dismissedVersion: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export const updatePromptStore = {
  offer(update: AvailableUpdate): void {
    if (update.version === dismissedVersion) return;
    current = update;
    emit();
  },
  dismiss(): void {
    dismissedVersion = current?.version ?? dismissedVersion;
    current = null;
    emit();
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: (): AvailableUpdate | null => current,
};

export function useAvailableUpdate(): AvailableUpdate | null {
  return useSyncExternalStore(updatePromptStore.subscribe, updatePromptStore.getSnapshot);
}
