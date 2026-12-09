import React, { ReactNode } from 'react';

// Penampung tema tunggal (dark, matte). Token warna dan ukuran diisi pada Fase B.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
