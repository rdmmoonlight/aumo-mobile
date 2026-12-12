import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { formatDayMonth } from '../../core/dateFormat';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';
import type { LedgerAccount, LedgerLine, LedgerResponse } from './ledgersApi';
import { useLedger } from './useLedger';

type Props = { route: { name: 'GeneralLedgerPermanent' | 'GeneralLedgerTemporary' } };

function headerText(report: LedgerResponse | null, isLoading: boolean): string {
  if (report === null) return isLoading ? 'Memuat buku besar...' : 'Buku besar belum dimuat';
  if (!report.hasPeriodSelected) return 'Belum ada periode dipilih';
  return report.selectedPeriodName ?? 'Periode terpilih';
}

const amountOrDash = (value: number): string => (value > 0 ? CurrencyFormatter.formatBare(value) : '-');

// Buku besar per akun; dipakai bersama oleh halaman Permanent dan Temporary
// (padanan LedgerScreen.kt). Kolom memakai bobot flex yang sama dengan Kotlin.
export function LedgerScreen({ route }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const { report, isLoading, errorMessage } = useLedger(route.name === 'GeneralLedgerTemporary');
  const accounts = report?.accounts ?? [];
  const bold = { fontFamily: AumoFontFamily.bold };
  const cell = [typography.labelSmall, { color: colors.textPrimary }];
  const muted = [typography.labelSmall, { color: colors.textMuted }];
  const showNetIncome = report?.isTemporary === true && report.netIncomeBeforeClosing !== null;

  const cells = (values: string[], style: typeof cell | typeof muted, weights: number[]) =>
    values.map((value, index) => (
      <Text key={index} style={[style, { flex: weights[index] }]}>
        {value}
      </Text>
    ));
  const WEIGHTS = [0.7, 2, 1.3, 1.3, 1.4];

  const lineRow = (line: LedgerLine, index: number) => (
    <View key={`${line.journalEntryId}-${index}`} style={{ flexDirection: 'row', paddingVertical: dimens.spacingSmall }}>
      <Text style={[muted, { flex: WEIGHTS[0] }]}>{formatDayMonth(line.entryDate)}</Text>
      <Text style={[cell, { flex: WEIGHTS[1] }]}>
        {line.description && line.description.trim() ? line.description : (line.transactionNumber ?? '')}
      </Text>
      <Text style={[cell, { flex: WEIGHTS[2] }]}>{amountOrDash(line.debit)}</Text>
      <Text style={[cell, { flex: WEIGHTS[3] }]}>{amountOrDash(line.credit)}</Text>
      <Text style={[muted, { flex: WEIGHTS[4] }]}>{CurrencyFormatter.formatBare(line.runningBalance)}</Text>
    </View>
  );

  const card = (account: LedgerAccount) => (
    <View style={{ marginBottom: dimens.spacingLarge, padding: dimens.spacingLarge, borderRadius: 8, backgroundColor: colors.surface }}>
      <Text style={[typography.bodyMedium, bold, { color: colors.textPrimary }]}>
        {`${account.referenceNumber} - ${account.accountName ?? ''}`}
      </Text>
      <Text style={[muted, { marginTop: dimens.spacingSmall }]}>
        {`Saldo Awal: ${CurrencyFormatter.format(account.beginningBalance)}`}
      </Text>
      <View style={{ flexDirection: 'row', marginTop: dimens.spacingSmall }}>
        {cells(['Tgl', 'Keterangan', 'Debit', 'Kredit', 'Saldo'], muted, WEIGHTS)}
      </View>
      {(account.lines ?? []).map(lineRow)}
      <Text style={[typography.bodySmall, bold, { color: colors.textPrimary, marginTop: dimens.spacingSmall }]}>
        {`Saldo Akhir: ${CurrencyFormatter.format(account.endingBalance)}`}
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: dimens.spacingLarge,
        paddingTop: dimens.spacingLarge + insets.top,
        paddingBottom: dimens.spacingLarge + insets.bottom,
      }}
      data={accounts}
      keyExtractor={(account) => String(account.accountId)}
      renderItem={({ item }) => card(item)}
      ListHeaderComponent={
        <View style={{ marginBottom: dimens.spacingSmall }}>
          <Text style={[typography.labelMedium, { color: colors.textMuted }]}>{headerText(report, isLoading)}</Text>
          {showNetIncome && (
            <Text
              style={[
                typography.bodySmall,
                bold,
                { color: (report?.netIncomeBeforeClosing ?? 0) >= 0 ? colors.good : colors.bad, marginTop: dimens.spacingSmall },
              ]}
            >
              {`Laba/Rugi Sebelum Penutupan: ${CurrencyFormatter.format(report?.netIncomeBeforeClosing ?? 0)}`}
            </Text>
          )}
          {errorMessage !== null && (
            <Text style={[typography.bodySmall, { color: colors.bad, marginTop: dimens.spacingSmall }]}>{errorMessage}</Text>
          )}
          {report !== null && report.hasPeriodSelected && accounts.length === 0 && !isLoading && (
            <Text style={[typography.bodySmall, { color: colors.textMuted, marginTop: dimens.spacingLarge }]}>
              Belum ada transaksi pada periode ini.
            </Text>
          )}
        </View>
      }
    />
  );
}
