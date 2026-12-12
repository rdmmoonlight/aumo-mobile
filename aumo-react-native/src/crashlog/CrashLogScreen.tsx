import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AumoButton } from '../ui/components/AumoButton';
import { ConfirmDialog } from '../ui/components/ConfirmDialog';
import { SnackbarDuration, useSnackbar } from '../ui/components/SnackbarHost';
import { useTheme } from '../ui/theme/ThemeProvider';
import { AppLogger, EMPTY_LOG_MESSAGE } from './appLogger';

// Layar untuk melihat, menyalin, dan menghapus log tersimpan. Padanan CrashLogActivity
// + CrashLogScreen. Log dibaca ulang setiap layar fokus.
export function CrashLogScreen() {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const { showSnackbar } = useSnackbar();
  const [content, setContent] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const isEmpty = content === EMPTY_LOG_MESSAGE;

  useFocusEffect(
    useCallback(() => {
      AppLogger.read().then(setContent);
    }, []),
  );

  const copy = async () => {
    if (isEmpty || content === '') {
      showSnackbar('Tidak ada log untuk disalin.', SnackbarDuration.short);
      return;
    }
    await Clipboard.setStringAsync(content);
    showSnackbar('Log berhasil disalin!', SnackbarDuration.short);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', columnGap: 8, padding: dimens.spacingLarge }}>
        <AumoButton label="Copy Log" style={{ flex: 1 }} onPress={copy} />
        <AumoButton
          label="Clear Log"
          color={colors.bad}
          style={{ flex: 1 }}
          onPress={() => (isEmpty ? showSnackbar('Log sudah kosong.', SnackbarDuration.short) : setConfirmClear(true))}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: dimens.spacingLarge, paddingBottom: dimens.spacingLarge + insets.bottom }}>
        <Text selectable style={[typography.labelMedium, { color: colors.textPrimary, fontFamily: 'monospace' }]}>
          {content}
        </Text>
      </ScrollView>

      {confirmClear && (
        <ConfirmDialog
          title="Hapus Log"
          message="Seluruh log akan dihapus permanen."
          confirmText="Hapus"
          dismissText="Batal"
          confirmColor={colors.bad}
          onConfirm={async () => {
            await AppLogger.clear();
            setContent(await AppLogger.read());
            setConfirmClear(false);
            showSnackbar('Log berhasil dihapus.', SnackbarDuration.short);
          }}
          onDismiss={() => setConfirmClear(false)}
        />
      )}
    </View>
  );
}
