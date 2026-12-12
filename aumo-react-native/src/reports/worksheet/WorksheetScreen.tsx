import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';
import { useReport } from '../useReport';
import { worksheetApi, type WorksheetReport } from './worksheetApi';

const COLUMN_HEADERS = [
  'Akun', 'TB Debit', 'TB Kredit', 'Adj Debit', 'Adj Kredit',
  'Adj.TB Debit', 'Adj.TB Kredit', 'L/R Debit', 'L/R Kredit', 'Neraca Debit', 'Neraca Kredit',
];

const fmt = (value: number): string => (value === 0 ? '' : CurrencyFormatter.format(value));

// Kertas kerja 11 kolom (padanan WorksheetScreen.kt). Tabel terlalu lebar untuk layar
// ponsel, jadi dibungkus scroll horizontal. Footer menampilkan tiga baris total standar:
// Total (sebelum plug), Laba/Rugi Bersih (plug ke Neraca), Total Akhir (setelah plug).
// Istilah "plug" tidak ditampilkan ke pengguna.
export function WorksheetScreen() {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const report = useReport<WorksheetReport>(worksheetApi.get);

  const tableRow = (cells: string[], isHeader: boolean, key: string) => (
    <View key={key} style={{ flexDirection: 'row' }}>
      {cells.map((text, index) => (
        <Text
          key={index}
          style={[
            typography.labelMedium,
            { color: isHeader ? colors.primary : colors.textPrimary },
            isHeader && { fontFamily: AumoFontFamily.bold },
            {
              width: index === 0 ? 140 : 110,
              paddingHorizontal: dimens.spacingLarge,
              paddingVertical: dimens.spacingSmall,
            },
          ]}
        >
          {text}
        </Text>
      ))}
    </View>
  );

  const footer = (totals: NonNullable<WorksheetReport['totals']>) => {
    const net = totals.netIncome;
    const positive = net >= 0;
    const loss = positive ? 0 : -net;
    // Laba Bersih menambah sisi Debit L/R dan sisi Kredit Neraca; Rugi Bersih sebaliknya.
    return [
      tableRow(
        ['Total', fmt(totals.tbDebit), fmt(totals.tbCredit), fmt(totals.adjDebit), fmt(totals.adjCredit),
          fmt(totals.adjTbDebit), fmt(totals.adjTbCredit), fmt(totals.isDebit), fmt(totals.isCredit),
          fmt(totals.bsDebit), fmt(totals.bsCredit)],
        true, 'total',
      ),
      tableRow(
        [positive ? 'Laba Bersih' : 'Rugi Bersih', '', '', '', '', '', '',
          positive ? fmt(net) : '', positive ? '' : fmt(loss), positive ? '' : fmt(loss), positive ? fmt(net) : ''],
        false, 'net',
      ),
      tableRow(
        ['Total Akhir', '', '', '', '', fmt(totals.adjTbDebit), fmt(totals.adjTbCredit),
          fmt(totals.isDebit + (positive ? net : 0)), fmt(totals.isCredit + loss),
          fmt(totals.bsDebit + loss), fmt(totals.bsCredit + (positive ? net : 0))],
        true, 'grand',
      ),
    ];
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: dimens.spacingLarge, paddingTop: dimens.spacingLarge + insets.top }}>
      <Text style={[typography.labelMedium, { color: colors.textMuted }]}>
        {report?.selectedPeriodName ?? 'Belum ada periode dipilih'}
      </Text>
      <ScrollView horizontal style={{ marginTop: dimens.spacingSmall }}>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
          {tableRow(COLUMN_HEADERS, true, 'header')}
          {(report?.rows ?? []).map((row) =>
            tableRow(
              [row.accountName, fmt(row.tbDebit), fmt(row.tbCredit), fmt(row.adjDebit), fmt(row.adjCredit),
                fmt(row.adjTbDebit), fmt(row.adjTbCredit), fmt(row.isDebit), fmt(row.isCredit),
                fmt(row.bsDebit), fmt(row.bsCredit)],
              false, String(row.accountId),
            ),
          )}
          {report?.totals ? footer(report.totals) : null}
        </ScrollView>
      </ScrollView>
    </View>
  );
}
