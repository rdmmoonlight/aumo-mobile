import React, { useEffect } from 'react';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AumoColors } from '../ui/theme/colors';
import { sessionExpiredHandler } from '../network/sessionExpiredHandler';
import { PlaceholderScreen } from '../ui/components/PlaceholderScreen';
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

const LoginPlaceholder = () => <PlaceholderScreen title="Login" />;
const HomePlaceholder = () => <PlaceholderScreen title="Home" />;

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
        <Stack.Screen name="Login" component={LoginPlaceholder} />
        <Stack.Screen name="Home" component={HomePlaceholder} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
