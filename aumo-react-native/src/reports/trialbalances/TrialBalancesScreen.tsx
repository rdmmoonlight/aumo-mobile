import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';
import { ReportInfoNote } from '../financials/ReportComponents';
import { trialBalancesApi, type TrialBalanceType, type TrialBalancesReport, type TrialBalancesRow } from './trialBalancesApi';
import { useReport } from '../useReport';

type TrialBalanceRoute = 'TrialBalances' | 'AdjustedTrialBalance' | 'PostClosingTrialBalance';
type Props = { route: { name: TrialBalanceRoute } };

const VARIANTS: Record<TrialBalanceRoute, { type: TrialBalanceType; fallbackTitle: string }> = {
  TrialBalances: { type: 'unadjusted', fallbackTitle: 'Neraca Saldo' },
  AdjustedTrialBalance: { type: 'adjusted', fallbackTitle: 'Neraca Saldo Disesuaikan' },
  PostClosingTrialBalance: { type: 'post-closing', fallbackTitle: 'Neraca Saldo Pasca-Penutupan' },
};

// Lebar tetap kolom Debit dan Kredit, rata kanan, agar kolom sejajar walau salah satu
// sisi kosong (Kotlin tidak memakai lebar tetap; lihat Fase G).
const AMOUNT_WIDTH = 110;

// Tabel Neraca Saldo untuk tiga varian (padanan TrialBalancesScreen.kt); beda hanya
// parameter "type". Pasca-penutupan baru tersedia setelah periode ditutup.
export function TrialBalancesScreen({ route }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const { type, fallbackTitle } = VARIANTS[route.name];
  const report = useReport<TrialBalancesReport>(() => trialBalancesApi.get(type));
  const notClosed = type === 'post-closing' && report?.hasPeriodSelected === true && report.isPeriodClosed === false;
  const bold = { fontFamily: AumoFontFamily.bold };
  const body = [typography.bodySmall, { color: colors.textPrimary }];

  const amount = (value: number) => (
    <Text style={[body, { width: AMOUNT_WIDTH, textAlign: 'right' }]}>{value > 0 ? CurrencyFormatter.format(value) : ''}</Text>
  );
  const row = (item: TrialBalancesRow) => (
    <View style={{ flexDirection: 'row', paddingVertical: dimens.spacingSmall }}>
      <Text style={[body, { flex: 1 }]}>{`${item.referenceNumber} - ${item.accountName}`}</Text>
      {amount(item.debit)}
      {amount(item.credit)}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: dimens.spacingLarge, paddingTop: dimens.spacingLarge + insets.top }}>
      <Text style={[typography.titleMedium, bold, { color: colors.textPrimary }]}>{report?.reportTitle ?? fallbackTitle}</Text>
      <Text style={[typography.labelMedium, { color: colors.textMuted, marginTop: 2 }]}>
        {report?.selectedPeriodName ?? 'Belum ada periode dipilih'}
      </Text>
      {notClosed && (
        <ReportInfoNote
          text={
            'Periode ini belum ditutup (closed), sehingga Post-Closing Trial Balance belum dibuat. ' +
            'Laporan ini baru tersedia setelah periode ditutup melalui halaman Periods.'
          }
        />
      )}
      <FlatList
        style={{ flex: 1, marginTop: dimens.spacingSmall }}
        data={report?.rows ?? []}
        keyExtractor={(item) => item.accountId}
        renderItem={({ item }) => row(item)}
      />
      {report !== null && !notClosed && (
        <View style={{ paddingBottom: insets.bottom }}>
          <Text style={[typography.bodyMedium, bold, { color: colors.textPrimary, marginTop: dimens.spacingSmall }]}>
            {`Debit: ${CurrencyFormatter.format(report.totalDebit)}   Kredit: ${CurrencyFormatter.format(report.totalCredit)}`}
          </Text>
          <Text
            style={[typography.labelMedium, bold, { color: report.isBalanced ? colors.good : colors.bad, marginTop: dimens.spacingSmall }]}
          >
            {report.isBalanced ? 'Balanced' : 'Unbalanced'}
          </Text>
        </View>
      )}
    </View>
  );
}
