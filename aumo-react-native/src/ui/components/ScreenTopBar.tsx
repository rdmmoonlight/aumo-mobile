import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AumoFontFamily } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';
import { TablerIcon } from './TablerIcon';

type Props = { title: string; onBack: () => void };

// Top bar dengan tombol kembali dan judul. Padanan Row + IconButton ArrowBack di
// ReportsMenuScreen dan CorrectingEntryPickerScreen (Kotlin).
export function ScreenTopBar({ title, onBack }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: insets.top + dimens.spacingSmall,
        paddingBottom: dimens.spacingSmall,
        paddingHorizontal: dimens.spacingSmall,
        backgroundColor: colors.background,
      }}
    >
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
        style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <TablerIcon name="arrowLeft" color={colors.textPrimary} />
      </Pressable>
      <Text style={[typography.titleLarge, { color: colors.textPrimary, fontFamily: AumoFontFamily.bold }]}>
        {title}
      </Text>
    </View>
  );
}
