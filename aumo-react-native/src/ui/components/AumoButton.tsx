import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { AumoFontFamily } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import { TablerIcon } from './TablerIcon';
import type { TablerIconName } from '../icons/TablerIcons';

type Props = {
  label: string;
  onPress: () => void;
  // Warna latar tombol; bawaan primary.
  color?: string;
  // Warna teks dan ikon; bawaan putih.
  contentColor?: string;
  icon?: TablerIconName;
  radius?: number;
  disabled?: boolean;
  bold?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Tombol utama: tinggi minimum 48 (buttonHeight). Padanan Button Material 3 dengan
// heightIn(min = AumoDimens.ButtonHeight) di Kotlin.
export function AumoButton({
  label,
  onPress,
  color,
  contentColor = '#FFFFFF',
  icon,
  radius = 8,
  disabled = false,
  bold = false,
  style,
}: Props) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={[
        {
          minHeight: dimens.buttonHeight,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          borderRadius: radius,
          backgroundColor: color ?? colors.primary,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {icon && (
        <View style={{ marginRight: dimens.spacingSmall }}>
          <TablerIcon name={icon} size={14} color={contentColor} />
        </View>
      )}
      <Text
        style={[
          icon ? typography.labelMedium : typography.labelLarge,
          { color: contentColor },
          bold && { fontFamily: AumoFontFamily.bold },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
