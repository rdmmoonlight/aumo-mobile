import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/routes';
import { SESSION_EXPIRED_MESSAGE } from '../network/sessionExpiredHandler';
import { sessionStore } from '../network/sessionStore';
import { TablerIcon } from '../ui/components/TablerIcon';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';
import { authenticateBiometric } from './biometric';
import { LoginCheckbox } from './LoginCheckbox';
import { useBiometricOptions } from './useBiometricOptions';
import { useLogin } from './useLogin';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

// Padanan LoginActivity.kt + LoginScreen.kt: email, kata sandi, "Ingat saya", biometrik.
export function LoginScreen({ navigation, route }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const goToHome = React.useCallback(() => navigation.replace('Home'), [navigation]);
  const { state, login } = useLogin(goToHome);
  const { showSetupCheckbox, showLoginButton } = useBiometricOptions();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [biometricSetup, setBiometricSetup] = useState(false);
  const [biometricError, setBiometricError] = useState<string | null>(null);

  const isLoading = state.status === 'loading';
  // Diarahkan ke sini oleh sessionExpiredHandler saat server menolak token (401).
  const errorMessage =
    biometricError ??
    (state.status === 'error' ? state.message : null) ??
    (route.params?.sessionExpired ? SESSION_EXPIRED_MESSAGE : null);

  const onBiometricSetupChange = (checked: boolean) => {
    setBiometricSetup(checked);
    // Aktivasi biometrik hanya masuk akal bila sesi disimpan: "Ingat saya" ikut dicentang.
    if (checked) setKeepSignedIn(true);
  };

  const onBiometricLogin = async () => {
    setBiometricError(null);
    const result = await authenticateBiometric('Masuk ke Aumo Finance');
    if (!result.success) {
      if (!result.cancelled) setBiometricError(result.message);
      return;
    }
    if (await sessionStore.restoreIntoSessionManager()) {
      goToHome();
    } else {
      setBiometricError('Sesi tersimpan tidak ditemukan. Silakan masuk dengan kata sandi.');
    }
  };

  const onLogin = () => {
    setBiometricError(null);
    login(email.trim(), password, keepSignedIn, biometricSetup);
  };

  const inputStyle = [
    typography.bodyMedium,
    {
      minHeight: dimens.inputHeightMin,
      marginTop: dimens.spacingSmall,
      paddingHorizontal: dimens.spacingLarge,
      borderWidth: 1,
      borderRadius: 4,
      borderColor: colors.border,
      backgroundColor: colors.background,
      color: colors.textPrimary,
    },
  ];
  const label = [typography.labelSmall, { color: colors.textMuted }];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        alignItems: 'center',
        paddingHorizontal: dimens.screenPadding,
        paddingTop: insets.top + 72,
        paddingBottom: insets.bottom + 32,
      }}
    >
      <Image source={require('../../assets/images/app_logo.png')} style={{ width: 88, height: 88 }} accessible={false} />
      <Text style={[typography.headlineSmall, { color: colors.textPrimary, fontFamily: AumoFontFamily.bold, marginTop: dimens.spacingLarge }]}>
        Aumo Finance
      </Text>
      <Text style={[typography.bodySmall, { color: colors.textMuted, marginTop: dimens.spacingSmall }]}>
        Kelola pembukuan keuangan Anda
      </Text>

      <View style={{ alignSelf: 'stretch', marginTop: 40, padding: 20, borderRadius: 16, backgroundColor: colors.surface }}>
        <Text style={label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="admin@email.com"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          style={inputStyle}
        />

        <Text style={[label, { marginTop: dimens.spacingLarge }]}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          style={inputStyle}
        />

        <View style={{ marginTop: 10 }}>
          <LoginCheckbox label="Ingat saya di perangkat ini" checked={keepSignedIn} onChange={setKeepSignedIn} />
          {showSetupCheckbox && (
            <LoginCheckbox label="Masuk dengan biometrik lain kali" checked={biometricSetup} onChange={onBiometricSetupChange} />
          )}
        </View>

        {errorMessage !== null && (
          <Text style={[typography.labelSmall, { color: colors.bad, marginTop: dimens.spacingSmall }]}>{errorMessage}</Text>
        )}

        <Pressable
          onPress={onLogin}
          disabled={isLoading}
          accessibilityRole="button"
          style={{
            minHeight: dimens.buttonHeight,
            marginTop: 20,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: dimens.spacingSmall,
            backgroundColor: colors.primary,
            opacity: isLoading ? 0.6 : 1,
          }}
        >
          {isLoading && <ActivityIndicator size="small" color={colors.textPrimary} />}
          <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{isLoading ? 'Memproses...' : 'Masuk'}</Text>
        </Pressable>

        {showLoginButton && (
          <Pressable
            onPress={onBiometricLogin}
            accessibilityRole="button"
            style={{
              minHeight: dimens.buttonHeight,
              marginTop: dimens.spacingSmall,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: dimens.spacingSmall,
              backgroundColor: colors.background,
            }}
          >
            <TablerIcon name="lock" size={dimens.iconSmall} />
            <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>Masuk dengan biometrik</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}
