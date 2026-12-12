import React, { useEffect } from 'react';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AumoColors } from '../ui/theme/colors';
import { sessionExpiredHandler } from '../network/sessionExpiredHandler';
import { DashboardScreen } from '../dashboard/DashboardScreen';
import { HomeScreen } from '../home/HomeScreen';
import { PlaceholderScreen } from '../ui/components/PlaceholderScreen';
import { LoginScreen } from '../auth/LoginScreen';
import { SplashScreen } from '../splash/SplashScreen';
import { CorrectingEntryPickerScreen } from '../correctingentry/CorrectingEntryPickerScreen';
import { JournalEntryScreen } from '../journal/JournalEntryScreen';
import { LedgerScreen } from '../reports/ledgers/LedgerScreen';
import { ReportsMenuScreen } from '../reports/menu/ReportsMenuScreen';
import { JournalReportScreen } from '../reports/journals/JournalReportScreen';
import { TrialBalancesScreen } from '../reports/trialbalances/TrialBalancesScreen';
import { WorksheetScreen } from '../reports/worksheet/WorksheetScreen';
import { CashFlowScreen } from '../reports/financials/CashFlowScreen';
import { ClosingJournalScreen } from '../reports/financials/ClosingJournalScreen';
import { FinancialPositionScreen } from '../reports/financials/FinancialPositionScreen';
import { IncomeStatementScreen } from '../reports/financials/IncomeStatementScreen';
import { RetainedEarningsScreen } from '../reports/financials/RetainedEarningsScreen';
import { CrashLogScreen } from '../crashlog/CrashLogScreen';
import { navigationRef } from './navigationRef';
import type { RootStackParamList } from './routes';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Satu tema dark; warna latar disamakan dengan AumoColors agar tidak ada kedip putih.
const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: AumoColors.primary,
    background: AumoColors.background,
    card: AumoColors.surface,
    text: AumoColors.textPrimary,
    border: AumoColors.border,
  },
};


// Tujuan menu Home yang layarnya dikerjakan pada langkah berikutnya. Setiap entri dihapus
// saat layar aslinya terdaftar.
const pending = (name: keyof RootStackParamList, title: string) => ({
  name,
  component: () => <PlaceholderScreen title={title} />,
});
const PENDING_SCREENS = [
  pending('Periods', 'Periode'),
  pending('Coa', 'Chart of Accounts'),
  pending('Settings', 'Pengaturan'),
];

export function AppNavigator() {
  // Sesi kedaluwarsa (401): hapus seluruh riwayat layar dan buka Login, padanan
  // FLAG_ACTIVITY_CLEAR_TASK pada SessionExpiredHandler.kt.
  useEffect(() => {
    sessionExpiredHandler.setListener(() => {
      if (!navigationRef.isReady()) return;
      navigationRef.resetRoot({ index: 0, routes: [{ name: 'Login', params: { sessionExpired: true } }] });
    });
    return () => sessionExpiredHandler.setListener(null);
  }, []);

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        // Setiap layar menggambar top bar sendiri (seperti Activity Compose di Kotlin).
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: AumoColors.background } }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} options={{ animation: 'none' }} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="CrashLog" component={CrashLogScreen} />
        <Stack.Screen name="JournalEntry" component={JournalEntryScreen} />
        <Stack.Screen name="CorrectingEntryPicker" component={CorrectingEntryPickerScreen} />
        <Stack.Screen name="ReportsMenu" component={ReportsMenuScreen} />
        <Stack.Screen name="GeneralJournalReport" component={JournalReportScreen} />
        <Stack.Screen name="AdjustingJournalReport" component={JournalReportScreen} />
        <Stack.Screen name="ReversingJournalReport" component={JournalReportScreen} />
        <Stack.Screen name="GeneralLedgerPermanent" component={LedgerScreen} />
        <Stack.Screen name="GeneralLedgerTemporary" component={LedgerScreen} />
        <Stack.Screen name="TrialBalances" component={TrialBalancesScreen} />
        <Stack.Screen name="AdjustedTrialBalance" component={TrialBalancesScreen} />
        <Stack.Screen name="PostClosingTrialBalance" component={TrialBalancesScreen} />
        <Stack.Screen name="Worksheet" component={WorksheetScreen} />
        <Stack.Screen name="IncomeStatement" component={IncomeStatementScreen} />
        <Stack.Screen name="RetainedEarnings" component={RetainedEarningsScreen} />
        <Stack.Screen name="FinancialPosition" component={FinancialPositionScreen} />
        <Stack.Screen name="CashFlow" component={CashFlowScreen} />
        <Stack.Screen name="ClosingJournal" component={ClosingJournalScreen} />
        {PENDING_SCREENS.map(({ name, component }) => (
          <Stack.Screen key={name} name={name} component={component} />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
