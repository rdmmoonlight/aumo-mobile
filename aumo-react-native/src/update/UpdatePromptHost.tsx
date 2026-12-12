import React from 'react';
import { AppLogger } from '../crashlog/appLogger';
import { ConfirmDialog } from '../ui/components/ConfirmDialog';
import { SnackbarDuration, useSnackbar } from '../ui/components/SnackbarHost';
import { appUpdateService } from './appUpdateService';
import { updatePromptStore, useAvailableUpdate } from './updatePromptStore';

// Dipasang satu kali di akar aplikasi (App.tsx). Menawarkan unduhan APK baru; pengguna
// memilih Unduh atau Nanti. Dialog tampil di atas layar mana pun yang sedang terbuka.
export function UpdatePromptHost() {
  const update = useAvailableUpdate();
  const { showSnackbar } = useSnackbar();
  if (!update) return null;

  const download = async () => {
    updatePromptStore.dismiss();
    showSnackbar(`Mengunduh pembaruan v${update.version}...`, SnackbarDuration.short);
    try {
      await appUpdateService.downloadAndInstall(update);
    } catch (error) {
      AppLogger.error('AppUpdateService', 'Download/install gagal', error);
      showSnackbar('Pembaruan gagal diunduh. Coba lagi nanti.');
    }
  };

  return (
    <ConfirmDialog
      title="Pembaruan Tersedia"
      message={`Versi v${update.version} sudah tersedia. Unduh dan pasang sekarang?`}
      confirmText="Unduh"
      dismissText="Nanti"
      onConfirm={download}
      onDismiss={updatePromptStore.dismiss}
    />
  );
}
