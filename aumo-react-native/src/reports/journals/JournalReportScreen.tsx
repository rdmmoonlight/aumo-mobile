import React, { useMemo } from 'react';
import { SectionList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurrencyFormatter } from '../../core/currencyFormatter';
import { datePart, formatLongDate, formatTimestamp } from '../../core/dateFormat';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';
import { journalsReportApi, type JournalReportEntry, type JournalReportLine } from './journalsReportApi';
import { useJournalReport } from './useJournalReport';

type JournalReportRoute = 'GeneralJournalReport' | 'AdjustingJournalReport' | 'ReversingJournalReport';
type Props = { route: { name: JournalReportRoute } };

// Satu layar untuk General, Adjusting, dan Reversing Journal (bukan tiga salinan),
// padanan BaseJournalReportActivity + JournalReportScreen. Hanya endpoint yang beda.
const CALLS: Record<JournalReportRoute, () => Promise<Response>> = {
  GeneralJournalReport: journalsReportApi.getGeneral,
  AdjustingJournalReport: journalsReportApi.getAdjusting,
  ReversingJournalReport: journalsReportApi.getReversing,
};

const DEFAULT_PERIOD_LABEL = 'Belum ada periode dipilih';
// Indentasi baris kredit. Nominal debit digeser mundur sejauh yang sama, sehingga
// nominal debit dan kredit sengaja tidak sejajar (sama seperti Kotlin).
const CREDIT_INDENT = '\u00A0'.repeat(8);

type DateSection = { key: string; data: JournalReportEntry[] };

function groupByDate(entries: JournalReportEntry[]): DateSection[] {
  const map = new Map<string, JournalReportEntry[]>();
  entries.forEach((entry) => {
    const key = datePart(entry.entryDate);
    map.set(key, [...(map.get(key) ?? []), entry]);
  });
  return [...map.keys()].sort().map((key) => ({ key, data: map.get(key) ?? [] }));
}

// Hanya "Dibuat", dan "Diubah" bila entri pernah diedit (updatedAt beda dari createdAt).
function timestampLabel(entry: JournalReportEntry): string {
  const created = `Dibuat ${formatTimestamp(entry.createdAt)}`;
  const updated = entry.updatedAt;
  return updated !== null && updated !== entry.createdAt ? `${created} \u00B7 Diubah ${formatTimestamp(updated)}` : created;
}

export function JournalReportScreen({ route }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const { entries, selectedPeriodName } = useJournalReport(CALLS[route.name]);
  const sections = useMemo(() => groupByDate(entries), [entries]);
  const text = [typography.bodySmall, { color: colors.textPrimary }];

  // Nama akun + deskripsi (pemisah " - "); nominal tanpa "Rp" karena mata uang sudah
  // dinyatakan di header halaman.
  const lineRow = (line: JournalReportLine) => {
    const label =
      `${line.referenceNumber} - ${line.accountName}` +
      (line.lineDescription && line.lineDescription.trim() ? ` - ${line.lineDescription}` : '');
    const isDebit = line.debit > 0;
    return (
      <View key={line.id} style={{ flexDirection: 'row', paddingVertical: 1 }}>
        <Text style={[text, { flex: 1 }]}>{isDebit ? label : `${CREDIT_INDENT}${label}`}</Text>
        <Text style={text}>
          {isDebit ? `${CurrencyFormatter.formatBare(line.debit)}${CREDIT_INDENT}` : CurrencyFormatter.formatBare(line.credit)}
        </Text>
      </View>
    );
  };

  const card = (entry: JournalReportEntry) => (
    <View
      style={{
        marginBottom: dimens.spacingSmall,
        padding: dimens.spacingLarge,
        borderRadius: 8,
        backgroundColor: colors.surface,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[text, { flex: 1 }]}>{entry.transactionNumber}</Text>
        <Text style={[typography.labelSmall, { color: colors.textMuted, marginRight: dimens.spacingSmall }]}>
          {timestampLabel(entry)}
        </Text>
      </View>
      <View style={{ marginTop: dimens.spacingSmall }}>
        {[...(entry.lines ?? [])].sort((a, b) => a.lineOrder - b.lineOrder).map(lineRow)}
      </View>
    </View>
  );

  return (
    <SectionList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        padding: dimens.spacingLarge,
        paddingTop: dimens.spacingLarge + insets.top,
        paddingBottom: dimens.spacingLarge + insets.bottom,
      }}
      sections={sections}
      keyExtractor={(entry) => String(entry.id)}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <Text style={[typography.bodyMedium, { color: colors.textMuted, marginBottom: dimens.spacingSmall }]}>
          {`${selectedPeriodName ?? DEFAULT_PERIOD_LABEL} \u00B7 Nominal dalam Rupiah`}
        </Text>
      }
      renderSectionHeader={({ section }) => (
        <Text
          style={[
            typography.titleMedium,
            {
              color: colors.textMuted,
              fontFamily: AumoFontFamily.bold,
              paddingTop: dimens.spacingLarge,
              paddingBottom: dimens.spacingSmall,
            },
          ]}
        >
          {formatLongDate(section.key)}
        </Text>
      )}
      renderItem={({ item }) => card(item)}
    />
  );
}
