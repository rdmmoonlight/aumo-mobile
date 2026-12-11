import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../core/currencyFormatter';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';
import type { CashAccountEntry } from './dashboardApi';
import { useDashboard } from './useDashboard';

// Ringkasan posisi keuangan periode berjalan. Padanan DashboardScreen.kt.
export function DashboardScreen() {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const summary = useDashboard();
  const bold = { fontFamily: AumoFontFamily.bold };
  const muted = [typography.labelSmall, { color: colors.textMuted }];

  const balanceLine = (label: string, value: number, big: boolean, top = 0) => (
    <View style={{ marginTop: top }}>
      <Text style={muted}>{label}</Text>
      <Text style={[big ? typography.titleMedium : typography.bodyLarge, { color: colors.textPrimary }, big && bold]}>
        {CurrencyFormatter.format(value)}
      </Text>
    </View>
  );

  const cashBank = (title: string, entries: CashAccountEntry[], total: number, totalLabel: string) => (
    <View>
      <Text style={[typography.bodyMedium, bold, { color: colors.textPrimary, marginTop: 20 }]}>{title}</Text>
      <View style={{ marginTop: dimens.spacingSmall }}>
        {entries.map((entry) => (
          <View
            key={entry.accountId}
            style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: dimens.spacingSmall }}
          >
            <Text style={[typography.bodySmall, { color: colors.textPrimary, flex: 1 }]}>{entry.accountName}</Text>
            <Text style={[typography.bodySmall, { color: colors.textPrimary }]}>{CurrencyFormatter.format(entry.balance)}</Text>
          </View>
        ))}
      </View>
      <Text style={[muted, { marginTop: dimens.spacingSmall }]}>
        {`${totalLabel}: ${CurrencyFormatter.format(total)}`}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: dimens.screenPadding, paddingTop: dimens.screenPadding + insets.top, paddingBottom: dimens.screenPadding + insets.bottom }}
    >
      {summary === null || !summary.hasPeriodSelected ? (
        <Text style={[typography.labelMedium, { color: colors.textMuted }]}>Belum ada periode dipilih</Text>
      ) : (
        <>
          <Text style={[typography.labelMedium, { color: colors.textMuted }]}>{summary.selectedPeriodName ?? '-'}</Text>
          {summary.isPeriodClosed && (
            <Text style={[typography.labelSmall, { color: colors.bad, marginTop: dimens.spacingSmall }]}>Periode Ditutup</Text>
          )}

          {/* Ringkasan neraca */}
          <View style={{ marginTop: dimens.spacingLarge, padding: dimens.spacingLarge, backgroundColor: colors.surface }}>
            {balanceLine('Total Aset', summary.totalAssets, true)}
            {balanceLine('Total Liabilitas', summary.totalLiabilities, false, 12)}
            {balanceLine('Total Ekuitas', summary.totalEquity, false, 12)}
          </View>

          {/* Ringkasan laba rugi */}
          <View style={{ marginTop: dimens.spacingLarge, padding: dimens.spacingLarge, backgroundColor: colors.surfaceElevated }}>
            <Text style={muted}>Laba Bersih Periode Ini</Text>
            <Text style={[typography.headlineSmall, bold, { color: colors.good }]}>{CurrencyFormatter.format(summary.netIncome)}</Text>
            <Text style={[muted, { marginTop: dimens.spacingSmall }]}>
              {`Pendapatan ${CurrencyFormatter.format(summary.totalRevenue)}  \u2022  Beban ${CurrencyFormatter.format(summary.totalExpenses)}`}
            </Text>
          </View>

          {cashBank('Kas', summary.cashAccounts, summary.totalCashOnHand, 'Total Kas')}
          {cashBank('Bank', summary.bankAccounts, summary.totalBankBalance, 'Total Bank')}
        </>
      )}
    </ScrollView>
  );
}
