// Daftar route. Tiap Activity pada app Kotlin menjadi satu route (tanpa tab bawah,
// karena app Kotlin belum memakainya). Nama route mengikuti nama Activity tanpa akhiran
// "Activity". Layar didaftarkan di AppNavigator seiring pengerjaan Fase E; tipe disiapkan
// sekarang agar navigasi antar layar sudah terjaga tipenya.
export type RootStackParamList = {
  Splash: undefined;
  // sessionExpired true saat dialihkan karena 401 (lihat sessionExpiredHandler).
  Login: { sessionExpired?: boolean } | undefined;
  Home: undefined;
  Dashboard: undefined;
  Periods: undefined;
  Coa: undefined;
  // entryId: ubah entri. correctingSourceId: mode Correcting Entry atas entri sumber itu.
  JournalEntry: { entryId?: number; correctingSourceId?: number } | undefined;
  CorrectingEntryPicker: undefined;
  ReportsMenu: undefined;
  GeneralJournalReport: undefined;
  AdjustingJournalReport: undefined;
  ReversingJournalReport: undefined;
  GeneralLedgerPermanent: undefined;
  GeneralLedgerTemporary: undefined;
  TrialBalances: undefined;
  AdjustedTrialBalance: undefined;
  PostClosingTrialBalance: undefined;
  Worksheet: undefined;
  IncomeStatement: undefined;
  RetainedEarnings: undefined;
  FinancialPosition: undefined;
  CashFlow: undefined;
  ClosingJournal: undefined;
  Settings: undefined;
  Logout: undefined;
  CrashLog: undefined;
};

export type RouteName = keyof RootStackParamList;
