import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from './src/ui/theme/ThemeProvider';
import { AppNavigator } from './src/navigation/AppNavigator';
import { SnackbarHost } from './src/ui/components/SnackbarHost';

// Akar aplikasi: tema membungkus navigasi, host snackbar berada paling atas.
export default function App() {
  return (
    <ThemeProvider>
      <StatusBar style="light" />
      <AppNavigator />
      <SnackbarHost />
    </ThemeProvider>
  );
}
