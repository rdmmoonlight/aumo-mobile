import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../ui/theme/ThemeProvider';

type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void };

// Padanan LoginCheckboxRow. Tanda centang digambar dari View (bukan glyph) agar tidak
// bergantung pada font. Baris setinggi 48 sebagai target sentuh.
export function LoginCheckbox({ label, checked, onChange }: Props) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', alignItems: 'center', minHeight: dimens.buttonHeight, gap: dimens.spacingSmall }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 3,
          borderWidth: 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: checked ? colors.primary : colors.textMuted,
          backgroundColor: checked ? colors.primary : 'transparent',
        }}
      >
        {checked && (
          <View
            style={{
              width: 10,
              height: 5,
              marginTop: -2,
              borderLeftWidth: 2,
              borderBottomWidth: 2,
              borderColor: colors.textPrimary,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        )}
      </View>
      <Text style={[typography.bodySmall, { color: colors.textPrimary, flexShrink: 1 }]}>{label}</Text>
    </Pressable>
  );
}
