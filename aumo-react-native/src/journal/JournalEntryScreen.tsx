import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { formatShortDateOf } from '../core/dateFormat';
import type { RootStackParamList } from '../navigation/routes';
import { AumoButton } from '../ui/components/AumoButton';
import { DatePickerDialog } from '../ui/components/DatePickerDialog';
import { OptionPickerModal } from '../ui/components/OptionPickerModal';
import { TablerIcon } from '../ui/components/TablerIcon';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';
import { JOURNAL_TYPES } from './journalDraft';
import { FieldLabel, JournalTextInput, PickerField } from './JournalFields';
import { JournalLineCard } from './JournalLineCard';
import { useJournalEntry } from './useJournalEntry';

type Props = NativeStackScreenProps<RootStackParamList, 'JournalEntry'>;

// Form Journal Entry. Satu layar untuk tiga mode: entri baru, ubah entri (entryId), dan
// Correcting Entry (correctingSourceId). Padanan JournalEntryActivity + JournalEntryScreen.
export function JournalEntryScreen({ navigation, route }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const entryId = route.params?.entryId ?? null;
  const correctingId = route.params?.correctingSourceId ?? null;
  const form = useJournalEntry(entryId, correctingId, () => navigation.goBack());
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const isEditable = !form.isLocked;
  const typeEditable = isEditable && !form.isCorrecting;
  const title = entryId !== null ? 'Edit Journal Entry' : form.isCorrecting ? 'Correcting Entry' : 'Journal Entry';
  const bold = { fontFamily: AumoFontFamily.bold };
  const box = {
    padding: dimens.spacingLarge,
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: colors.surface,
  } as const;

  const notice = (text: string, color: string, borderColor: string, icon: 'edit' | 'alertTriangle', strong: boolean) => (
    <View style={[box, { flexDirection: 'row', alignItems: 'center', borderColor }]}>
      <TablerIcon name={icon} size={16} color={color} />
      <Text style={[typography.bodySmall, strong && bold, { flex: 1, marginLeft: dimens.spacingSmall, color }]}>{text}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Text style={[typography.titleLarge, bold, { color: colors.textPrimary, padding: dimens.spacingLarge, paddingBottom: 0 }]}>{title}</Text>

      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: dimens.spacingLarge, rowGap: dimens.spacingLarge }}
      >
        {form.isLocked &&
          notice('This entry falls in a closed accounting period and cannot be modified.', colors.bad, colors.bad, 'alertTriangle', true)}
        {form.isCorrecting &&
          notice(
            `Correcting entry baru (nomor CE) atas ${form.correctingSourceNumber}. Entri asli tidak diubah. ` +
              'Baris di bawah membalik entri asli (debit dan kredit ditukar); sesuaikan atau tambahkan ' +
              'baris pencatatan yang benar, lalu simpan.',
            colors.textSecondary, colors.border, 'edit', false,
          )}

        {/* Journal Type, Entry Date, Transaction Number: satu kolom, rata kiri. */}
        <View style={[box, { rowGap: dimens.spacingLarge, borderRadius: 12, borderColor: colors.surfaceElevated }]}>
          <FieldLabel text="Journal Type" />
          <PickerField value={form.journalType} icon="selector" enabled={typeEditable} onPress={() => setTypePickerOpen(true)} />
          <FieldLabel text="Entry Date" />
          <PickerField value={formatShortDateOf(form.entryDate)} icon="calendar" enabled={isEditable} onPress={() => setDatePickerOpen(true)} />
          <FieldLabel text="Transaction Number" />
          <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>{form.transactionNumber || '\u2026'}</Text>
          {form.isCorrecting && (
            <>
              <FieldLabel text="Reason" />
              <JournalTextInput value={form.correctionReason} onChangeText={form.setCorrectionReason} editable={isEditable} />
            </>
          )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={[typography.titleMedium, bold, { color: colors.textPrimary }]}>Transaction Lines</Text>
          {isEditable && <AumoButton label="Add Line" icon="plus" onPress={form.addLine} />}
        </View>

        {form.lines.map((line) => (
          <JournalLineCard
            key={line.key}
            line={line}
            accounts={form.accounts}
            isEditable={isEditable}
            canRemove={form.lines.length > 1}
            onChange={(patch) => form.updateLine(line.key, patch)}
            onRemove={() => form.removeLine(line.key)}
          />
        ))}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          columnGap: dimens.spacingSmall,
          padding: dimens.spacingLarge,
          paddingBottom: dimens.spacingLarge + insets.bottom,
          borderWidth: 1,
          borderBottomWidth: 0,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          borderColor: colors.surfaceElevated,
          backgroundColor: colors.surface,
        }}
      >
        {entryId !== null && (
          <AumoButton label="Cancel" color={colors.surfaceElevated} contentColor={colors.textSecondary} radius={10} bold onPress={() => navigation.goBack()} />
        )}
        <AumoButton
          label={entryId === null ? 'Save' : 'Update'}
          color={colors.good}
          radius={10}
          bold
          disabled={form.isBusy}
          style={{ flex: 1 }}
          onPress={form.save}
        />
      </View>

      {typePickerOpen && (
        <OptionPickerModal
          title="Journal Type"
          options={JOURNAL_TYPES.map((type) => ({ key: type, label: type }))}
          selectedKey={form.journalType}
          onSelect={(key) => {
            form.setJournalType(key);
            setTypePickerOpen(false);
          }}
          onDismiss={() => setTypePickerOpen(false)}
        />
      )}
      {datePickerOpen && (
        <DatePickerDialog
          initial={form.entryDate}
          onDismiss={() => setDatePickerOpen(false)}
          onConfirm={(date) => {
            form.setEntryDate(date);
            setDatePickerOpen(false);
          }}
        />
      )}
    </View>
  );
}
