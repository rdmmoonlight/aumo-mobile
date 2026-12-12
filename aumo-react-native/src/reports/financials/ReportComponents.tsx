import React, { type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';

// Dipakai bersama oleh Income Statement, Retained Earnings, Financial Position,
// Cash Flow, dan Closing Journal (padanan ReportComponents.kt).

// Kerangka umum: nama periode di atas, lalu isi laporan yang bisa digulir.
export function FinancialReportScaffold({ periodName, children }: { periodName: string | null | undefined; children?: ReactNode }) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: dimens.spacingLarge,
        paddingTop: dimens.spacingLarge + insets.top,
        paddingBottom: dimens.spacingLarge + insets.bottom,
      }}
    >
      <Text style={[typography.labelMedium, { color: colors.textMuted }]}>{periodName ?? 'Belum ada periode dipilih'}</Text>
      {children}
    </ScrollView>
  );
}

// Satu baris "label (kiri), nominal (kanan)"; tebal untuk total, indentasi untuk sub-item.
export function ReportRow({ label, amount, bold = false, indent = false }: { label: string; amount: number; bold?: boolean; indent?: boolean }) {
  const { colors, typography, dimens } = useTheme();
  const weight = bold ? { fontFamily: AumoFontFamily.bold } : null;
  return (
    <View style={{ flexDirection: 'row', paddingVertical: dimens.spacingSmall }}>
      <Text style={[typography.bodySmall, weight, { flex: 1, color: bold ? colors.textPrimary : colors.textMuted }]}>
        {indent ? `\u00A0\u00A0\u00A0\u00A0${label}` : label}
      </Text>
      <Text style={[typography.bodySmall, weight, { color: colors.textPrimary }]}>{CurrencyFormatter.format(amount)}</Text>
    </View>
  );
}

export function ReportSectionTitle({ text }: { text: string }) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Text
      style={[
        typography.bodyMedium,
        { fontFamily: AumoFontFamily.bold, color: colors.textPrimary, paddingTop: dimens.spacingLarge, paddingBottom: dimens.spacingSmall },
      ]}
    >
      {text}
    </Text>
  );
}

export function ReportDivider() {
  const { colors, dimens } = useTheme();
  return <View style={{ height: 1, marginTop: dimens.spacingSmall, backgroundColor: colors.border }} />;
}

// Kotak informasi singkat, mis. saat periode belum ditutup.
export function ReportInfoNote({ text }: { text: string }) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Text
      style={[
        typography.bodySmall,
        {
          color: colors.textSecondary,
          marginTop: dimens.spacingLarge,
          padding: dimens.spacingLarge,
          borderRadius: 8,
          backgroundColor: colors.surfaceElevated,
        },
      ]}
    >
      {text}
    </Text>
  );
}
