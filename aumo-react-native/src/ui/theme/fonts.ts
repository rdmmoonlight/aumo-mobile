import { useFonts } from 'expo-font';

// Nama keluarga font. React Native tidak memetakan fontWeight ke berkas font
// kustom, jadi Regular dan Bold didaftarkan sebagai dua nama terpisah.
export const AumoFontFamily = {
  regular: 'Aptos',
  bold: 'Aptos-Bold',
  icons: 'TablerIcons',
} as const;

// Berkas font disalin dari app/src/main/res/font/ ke assets/fonts/.
const fontFiles = {
  [AumoFontFamily.regular]: require('../../../assets/fonts/aptos_regular.ttf'),
  [AumoFontFamily.bold]: require('../../../assets/fonts/aptos_bold.ttf'),
  [AumoFontFamily.icons]: require('../../../assets/fonts/tabler_icons.ttf'),
};

// Mengembalikan [siap, galat]. ThemeProvider (langkah 12) menahan tampilan
// sampai font siap.
export function useAumoFonts() {
  return useFonts(fontFiles);
}
