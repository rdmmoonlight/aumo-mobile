import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { OptionPickerModal } from '../ui/components/OptionPickerModal';
import { TablerIcon } from '../ui/components/TablerIcon';
import { useTheme } from '../ui/theme/ThemeProvider';
import type { Account } from './accountsApi';
import type { JournalLineDraft } from './journalDraft';
import { JournalTextInput, PickerField, ThousandsAmountField } from './JournalFields';

type Props = {
  line: JournalLineDraft;
  accounts: Account[];
  isEditable: boolean;
  canRemove: boolean;
  onChange: (patch: Partial<Omit<JournalLineDraft, 'key'>>) => void;
  onRemove: () => void;
};

// Satu baris transaksi: akun, deskripsi, debit, dan kredit (padanan JournalLineCard).
export function JournalLineCard({ line, accounts, isEditable, canRemove, onChange, onRemove }: Props) {
  const { colors, dimens } = useTheme();
  const [pickerOpen, setPickerOpen] = useState(false);
  const selected = accounts.find((account) => account.id === line.accountId);
  const label = (account: Account) => `${account.referenceNumber} - ${account.accountName}`;

  return (
    <View
      style={{
        padding: dimens.spacingLarge,
        rowGap: dimens.spacingSmall,
        borderWidth: 1,
        borderRadius: 12,
        borderColor: colors.surfaceElevated,
        backgroundColor: colors.surface,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: dimens.spacingSmall }}>
        <PickerField
          style={{ flex: 1 }}
          value={selected ? label(selected) : ''}
          placeholder="Select Account"
          icon="selector"
          enabled={isEditable}
          onPress={() => setPickerOpen(true)}
        />
        {isEditable && canRemove && (
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel="Hapus baris"
            style={{
              width: 48,
              height: 48,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              backgroundColor: 'rgba(215,25,47,0.15)',
            }}
          >
            <TablerIcon name="trash" size={16} color={colors.bad} />
          </Pressable>
        )}
      </View>

      <JournalTextInput
        value={line.description}
        onChangeText={(description) => onChange({ description })}
        editable={isEditable}
        placeholder="Description"
      />

      <View style={{ flexDirection: 'row', columnGap: dimens.spacingSmall }}>
        <ThousandsAmountField label="Debit" rawDigits={line.debit} editable={isEditable} onChange={(debit) => onChange({ debit })} />
        <ThousandsAmountField label="Credit" rawDigits={line.credit} editable={isEditable} onChange={(credit) => onChange({ credit })} />
      </View>

      {pickerOpen && (
        <OptionPickerModal
          title="Select Account"
          options={accounts.map((account) => ({ key: String(account.id), label: label(account) }))}
          selectedKey={line.accountId === null ? null : String(line.accountId)}
          onSelect={(key) => {
            onChange({ accountId: Number(key) });
            setPickerOpen(false);
          }}
          onDismiss={() => setPickerOpen(false)}
        />
      )}
    </View>
  );
}
