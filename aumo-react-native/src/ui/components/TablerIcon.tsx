import React from 'react';
import { Text } from 'react-native';
import { TablerIcons, TablerIconName } from '../icons/TablerIcons';
import { AumoFontFamily } from '../theme/fonts';
import { AumoColors } from '../theme/colors';
import { AumoDimens } from '../theme/dimens';

type Props = {
  name: TablerIconName;
  size?: number;
  color?: string;
};

// Menampilkan satu glyph Tabler Icons sebagai teks berikon.
// Ukuran bawaan iconStandard (24).
export function TablerIcon({
  name,
  size = AumoDimens.iconStandard,
  color = AumoColors.textPrimary,
}: Props) {
  return (
    <Text
      style={{
        width: size,
        height: size,
        fontFamily: AumoFontFamily.icons,
        fontSize: size,
        lineHeight: size,
        color,
        textAlign: 'center',
        includeFontPadding: false,
      }}
    >
      {TablerIcons[name]}
    </Text>
  );
}
