// Format Rupiah konsisten di seluruh app: "Rp 1.234.567" (tanpa desimal, pemisah ribuan
// titik sesuai locale Indonesia). Nilai negatif memakai tanda minus di depan "Rp",
// mis. "-Rp 50.000". Padanan CurrencyFormatter.kt.
//
// Pemisah ribuan ditulis manual (bukan Intl) agar hasilnya sama di semua perangkat
// tanpa bergantung pada data locale mesin JavaScript.
function group(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Math.round JavaScript membulatkan .5 ke atas, sama seperti Math.round di Kotlin.
function roundedAbsDigits(amount: number): { negative: boolean; digits: string } {
  const rounded = Math.round(amount);
  return { negative: rounded < 0, digits: String(Math.abs(rounded)) };
}

export const CurrencyFormatter = {
  format(amount: number): string {
    const { negative, digits } = roundedAbsDigits(amount);
    return `${negative ? '-Rp ' : 'Rp '}${group(digits)}`;
  },

  // Dipakai di baris General dan Adjusting Journal: nominal murni tanpa "Rp"
  // (mata uang sudah dinyatakan sekali di header halaman, standar profesional).
  formatBare(amount: number): string {
    const { negative, digits } = roundedAbsDigits(amount);
    return `${negative ? '-' : ''}${group(digits)}`;
  },

  // Dipakai di kotak input Debit/Kredit: pemisah ribuan titik sambil mengetik, TANPA
  // "Rp". Input berupa string digit mentah (hasil filter non-digit), mis. "150000"
  // menjadi "150.000".
  formatDigitsGrouped(rawDigits: string): string {
    if (rawDigits.length === 0) return '';
    if (!/^\d+$/.test(rawDigits)) return rawDigits;
    // Hapus nol di depan, sama seperti toLongOrNull lalu format di Kotlin.
    return group(rawDigits.replace(/^0+(?=\d)/, ''));
  },
};
