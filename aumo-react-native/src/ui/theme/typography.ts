import { TextStyle } from 'react-native';

// Skala tipografi Aumo, mengikuti docs/TYPOGRAPHY-SCALE.md.
// Ukuran yang tidak disebut di dokumen (displayMedium, displaySmall, titleSmall,
// labelLarge) memakai nilai bawaan Material 3. lineHeight dan letterSpacing
// juga mengikuti bawaan Material 3, sama seperti Typography.copy() di Theme.kt.
// Nama keluarga font 'Aptos' didaftarkan pada langkah 10.
const FONT = 'Aptos';

export type AumoTypographyStyle =
  | 'displayLarge'
  | 'displayMedium'
  | 'displaySmall'
  | 'headlineLarge'
  | 'headlineMedium'
  | 'headlineSmall'
  | 'titleLarge'
  | 'titleMedium'
  | 'titleSmall'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'bodySmall'
  | 'labelLarge'
  | 'labelMedium'
  | 'labelSmall';

export const AumoTypography: Record<AumoTypographyStyle, TextStyle> = {
  displayLarge: { fontFamily: FONT, fontSize: 32, lineHeight: 64, letterSpacing: -0.25 },
  displayMedium: { fontFamily: FONT, fontSize: 45, lineHeight: 52, letterSpacing: 0 },
  displaySmall: { fontFamily: FONT, fontSize: 36, lineHeight: 44, letterSpacing: 0 },
  headlineLarge: { fontFamily: FONT, fontSize: 28, lineHeight: 40, letterSpacing: 0 },
  headlineMedium: { fontFamily: FONT, fontSize: 24, lineHeight: 36, letterSpacing: 0 },
  headlineSmall: { fontFamily: FONT, fontSize: 20, lineHeight: 32, letterSpacing: 0 },
  titleLarge: { fontFamily: FONT, fontSize: 18, lineHeight: 28, letterSpacing: 0 },
  titleMedium: { fontFamily: FONT, fontSize: 16, lineHeight: 24, letterSpacing: 0.15 },
  titleSmall: { fontFamily: FONT, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  bodyLarge: { fontFamily: FONT, fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { fontFamily: FONT, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { fontFamily: FONT, fontSize: 13, lineHeight: 16, letterSpacing: 0.4 },
  labelLarge: { fontFamily: FONT, fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { fontFamily: FONT, fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  labelSmall: { fontFamily: FONT, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
};
