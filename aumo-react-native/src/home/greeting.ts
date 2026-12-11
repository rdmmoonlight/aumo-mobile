// Sapaan menurut jam perangkat. Padanan getDynamicGreeting di HomeScreen.kt.
export function getDynamicGreeting(date: Date = new Date()): string {
  const h = date.getHours();
  if (h >= 4 && h <= 11) return 'Selamat pagi';
  if (h >= 12 && h <= 14) return 'Selamat siang';
  if (h >= 15 && h <= 17) return 'Selamat sore';
  if (h >= 18 && h <= 20) return 'Selamat malam';
  return 'Barakallahu fiik, selamat beristirahat';
}
