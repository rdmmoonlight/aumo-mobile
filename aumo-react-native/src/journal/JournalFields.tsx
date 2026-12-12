import React, { useState } from 'react';
import { Pressable, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { CurrencyFormatter } from '../core/currencyFormatter';
import { TablerIcon } from '../ui/components/TablerIcon';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';

// Kotak isian form jurnal (padanan journalFieldColors di JournalEntryScreen.kt):
// latar Background, border SurfaceElevated, border Primary saat fokus.
function useFieldStyle(focused: boolean, editable: boolean) {
  const { colors, typography } = useTheme();
  return [
    typography.bodyLarge,
    {
      minHeight: 48,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderRadius: 8,
      color: editable ? colors.textPrimary : colors.textSecondary,
      backgroundColor: colors.background,
      borderColor: focused ? colors.primary : colors.surfaceElevated,
    },
  ];
}

export function FieldLabel({ text }: { text: string }) {
  const { colors, typography } = useTheme();
  return <Text style={[typography.labelSmall, { color: colors.textSecondary, fontFamily: AumoFontFamily.bold }]}>{text}</Text>;
}

export function JournalTextInput({ editable = true, ...props }: TextInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      editable={editable}
      placeholderTextColor={colors.textSecondary}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={useFieldStyle(focused, editable)}
    />
  );
}

// Kotak yang membuka daftar pilihan atau dialog saat diketuk (jenis jurnal, akun, tanggal).
export function PickerField({
  value,
  placeholder,
  icon,
  enabled,
  onPress,
  style,
}: {
  value: string;
  placeholder?: string;
  icon: 'selector' | 'calendar';
  enabled: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
      style={[
        {
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          borderWidth: 1,
          borderRadius: 8,
          borderColor: colors.surfaceElevated,
          backgroundColor: colors.background,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[typography.bodyLarge, { flex: 1, color: value ? (enabled ? colors.textPrimary : colors.textSecondary) : colors.textSecondary }]}
      >
        {value || placeholder || ''}
      </Text>
      <View style={{ marginLeft: dimens.spacingSmall }}>
        <TablerIcon name={icon} size={dimens.iconSmall} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
}

// Isian Debit/Kredit dengan pemisah ribuan otomatis: pengguna mengetik digit, tampilan
// langsung "150.000", nilai yang disimpan tetap digit mentah.
export function ThousandsAmountField({
  label,
  rawDigits,
  editable,
  onChange,
}: {
  label: string;
  rawDigits: string;
  editable: boolean;
  onChange: (digits: string) => void;
}) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={[typography.labelSmall, { color: colors.textSecondary }]}>{label}</Text>
      <View style={{ height: 2 }} />
      <JournalTextInput
        value={CurrencyFormatter.formatDigitsGrouped(rawDigits)}
        onChangeText={(text) => onChange(text.replace(/\D/g, ''))}
        editable={editable}
        placeholder="0"
        keyboardType="number-pad"
      />
    </View>
  );
}
