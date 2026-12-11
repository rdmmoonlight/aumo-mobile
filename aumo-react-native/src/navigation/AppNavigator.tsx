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
  pending('JournalEntry', 'Journal Entry'),
  pending('GeneralJournalReport', 'General Journal'),
  pending('Periods', 'Periode'),
  pending('Coa', 'Chart of Accounts'),
  pending('ReportsMenu', 'Reports'),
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
        {PENDING_SCREENS.map(({ name, component }) => (
          <Stack.Screen key={name} name={name} component={component} />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
