import React, { createContext, ReactNode, useContext } from 'react';
import { View } from 'react-native';
import { AumoColors } from './colors';
import { AumoDimens } from './dimens';
import { AumoTypography } from './typography';
import { useAumoFonts } from './fonts';

// Satu tema (dark, matte). Tidak mengikuti tema sistem.
const theme = {
  colors: AumoColors,
  typography: AumoTypography,
  dimens: AumoDimens,
} as const;

export type AumoTheme = typeof theme;

const ThemeContext = createContext<AumoTheme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useAumoFonts();

  // Tahan tampilan sampai font siap. Latar tetap gelap agar tidak ada kedip putih.
  // Bila font gagal dimuat, aplikasi tetap dibuka dengan font sistem.
  const ready = fontsLoaded || fontError !== null;

  return (
    <ThemeContext.Provider value={theme}>
      <View style={{ flex: 1, backgroundColor: AumoColors.background }}>
        {ready ? children : null}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): AumoTheme {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useTheme harus dipanggil di dalam ThemeProvider.');
  }
  return value;
}
