import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AumoFontFamily } from '../theme/fonts';

type Props = {
  title: string;
  message: string;
  confirmText: string;
  dismissText: string;
  onConfirm: () => void;
  onDismiss: () => void;
  confirmColor?: string;
};

// Dialog konfirmasi dua tombol untuk aksi yang tidak bisa dibatalkan
// (mis. hapus entri, tutup periode). Dipasang bersyarat oleh layar: tampil saat dirender.
// Tombol teks di dalam dialog dikecualikan dari aturan tinggi 48 (lihat SPACING-SCALE.md).
export function ConfirmDialog({
  title,
  message,
  confirmText,
  dismissText,
  onConfirm,
  onDismiss,
  confirmColor,
}: Props) {
  const { colors, typography, dimens } = useTheme();

  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
      <Pressable
        onPress={onDismiss}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: dimens.screenPadding,
          backgroundColor: 'rgba(0,0,0,0.6)',
        }}
      >
        {/* Pressable di dalam menahan sentuhan agar tidak menutup dialog. */}
        <Pressable
          style={{
            width: '100%',
            maxWidth: 560,
            padding: 24,
            borderRadius: 28,
            backgroundColor: colors.surface,
          }}
        >
          <Text
            style={[
              typography.headlineSmall,
              { fontFamily: AumoFontFamily.bold, color: colors.textPrimary },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              typography.bodyMedium,
              { color: colors.textSecondary, marginTop: dimens.spacingLarge },
            ]}
          >
            {message}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              marginTop: 24,
              columnGap: dimens.spacingSmall,
            }}
          >
            <DialogButton label={dismissText} color={colors.textMuted} onPress={onDismiss} />
            <DialogButton
              label={confirmText}
              color={confirmColor ?? colors.primary}
              onPress={onConfirm}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function DialogButton({
  label,
  color,
  onPress,
}: {
  label: string;
  color: string;
  onPress: () => void;
}) {
  const { typography, dimens } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={{
        minHeight: 40,
        justifyContent: 'center',
        paddingHorizontal: dimens.spacingLarge,
      }}
    >
      <Text style={[typography.labelLarge, { color }]}>{label}</Text>
    </Pressable>
  );
}
