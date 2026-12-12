import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CurrencyFormatter } from '../core/currencyFormatter';
import { formatShortDate } from '../core/dateFormat';
import type { RootStackParamList } from '../navigation/routes';
import type { JournalReportEntry } from '../reports/journals/journalsReportApi';
import { ScreenTopBar } from '../ui/components/ScreenTopBar';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';
import { useCorrectingEntryPicker } from './useCorrectingEntryPicker';

type Props = NativeStackScreenProps<RootStackParamList, 'CorrectingEntryPicker'>;

// Langkah 1 Correcting Entry: pilih entri yang salah. Langkah 2 (form koreksi) memakai
// layar JournalEntry dalam mode koreksi, sehingga tampilan form identik dengan Journal Entry.
export function CorrectingEntryPickerScreen({ navigation }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const { entries, selectedPeriodName, isPeriodClosed, isLoading } = useCorrectingEntryPicker();
  const bold = { fontFamily: AumoFontFamily.bold };

  const card = (entry: JournalReportEntry) => {
    const total = (entry.lines ?? []).reduce((sum, line) => sum + line.debit, 0);
    return (
      <Pressable
        onPress={() => navigation.navigate('JournalEntry', { correctingSourceId: entry.id })}
        accessibilityRole="button"
        style={{ padding: dimens.spacingLarge, borderRadius: 8, backgroundColor: colors.surface }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[typography.bodyMedium, bold, { flex: 1, color: colors.textPrimary }]}>{entry.transactionNumber}</Text>
          <Text style={[typography.labelSmall, { color: colors.textMuted }]}>{entry.journalType}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Text style={[typography.bodySmall, { flex: 1, color: colors.textMuted }]}>{formatShortDate(entry.entryDate)}</Text>
          <Text style={[typography.bodySmall, { color: colors.textPrimary }]}>{CurrencyFormatter.format(total)}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenTopBar title="Correcting Entry" onBack={() => navigation.goBack()} />
      <View style={{ flex: 1, paddingHorizontal: dimens.spacingLarge }}>
        <Text style={[typography.bodyMedium, { color: colors.textMuted }]}>
          {`${selectedPeriodName ?? 'Belum ada periode dipilih'} \u00B7 Pilih entri yang akan dikoreksi`}
        </Text>
        {isPeriodClosed && (
          <Text style={[typography.bodySmall, { color: colors.bad, marginTop: dimens.spacingSmall }]}>
            Periode ini sudah ditutup. Entri koreksi dicatat pada tanggal yang Anda pilih di form.
          </Text>
        )}
        {entries.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[typography.bodyMedium, { color: colors.textMuted }]}>
              {isLoading ? 'Memuat...' : 'Belum ada entri yang dapat dikoreksi.'}
            </Text>
          </View>
        ) : (
          <FlatList
            style={{ flex: 1 }}
            data={entries}
            keyExtractor={(entry) => `${entry.journalType}-${entry.id}`}
            ItemSeparatorComponent={() => <View style={{ height: dimens.spacingSmall }} />}
            contentContainerStyle={{ paddingVertical: dimens.spacingLarge, paddingBottom: dimens.spacingLarge + insets.bottom }}
            renderItem={({ item }) => card(item)}
          />
        )}
      </View>
    </View>
  );
}
