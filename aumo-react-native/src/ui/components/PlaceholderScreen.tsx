import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

// Layar sementara untuk route yang isinya dikerjakan pada langkah berikutnya.
// Dihapus satu per satu saat layar aslinya selesai.
export function PlaceholderScreen({ title }: { title: string }) {
  const { colors, typography, dimens } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: dimens.screenPadding,
        backgroundColor: colors.background,
      }}
    >
      <Text style={[typography.headlineSmall, { color: colors.textPrimary }]}>{title}</Text>
    </View>
  );
}
