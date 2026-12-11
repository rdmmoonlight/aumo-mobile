import React, { useEffect, useMemo } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { dbConnectionManager, useDbConnected } from '../data/dbConnectionManager';
import type { RootStackParamList } from '../navigation/routes';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';
import { getDynamicGreeting } from './greeting';
import { BentoCard, HeroCard, type HomeMenuItem } from './HomeCards';
import { HomeTopBar } from './HomeTopBar';
import { pingBackend } from './pingBackend';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// Padanan HomeActivity.kt + HomeScreen.kt. Menu utama: dua kartu besar (Dashboard,
// Reports) dan grid 2x2 (Journal Entry, General Journal, Periode, Chart of Accounts).
export function HomeScreen({ navigation }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const isDbConnected = useDbConnected();
  const greeting = useMemo(() => getDynamicGreeting(), []);

  // Warmup cold start Render, lalu heartbeat sekali per proses (tetap jalan walau
  // pindah layar). Keduanya aman dipanggil berulang.
  useEffect(() => {
    dbConnectionManager.ensureConnected(pingBackend).catch(() => undefined);
    dbConnectionManager.startHeartbeat(pingBackend);
  }, []);

  const item = (title: string, subtitle: string, icon: HomeMenuItem['icon'], route: keyof RootStackParamList): HomeMenuItem => ({
    title,
    subtitle,
    icon,
    onClick: () => navigation.navigate(route as 'Dashboard'),
  });

  const dashboard = item('Dashboard', 'Ringkasan posisi keuangan periode berjalan', 'layoutDashboard', 'Dashboard');
  const reports = item('Reports', 'Buku besar, neraca saldo, laporan keuangan', 'reportAnalytics', 'ReportsMenu');
  const journalEntry = item('Journal Entry', 'Catat transaksi baru', 'filePlus', 'JournalEntry');
  const generalJournal = item('General Journal', 'Riwayat jurnal umum', 'book', 'GeneralJournalReport');
  const periods = item('Periode', 'Kelola periode akuntansi', 'calendar', 'Periods');
  const coa = item('Chart of Accounts', 'Daftar & kategori akun', 'gitFork', 'Coa');

  const row = { flex: 1, flexDirection: 'row', gap: 10 } as const;
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <HomeTopBar isDbConnected={isDbConnected} onSettingsClick={() => navigation.navigate('Settings')} />
      <View
        style={{
          flex: 1,
          justifyContent: 'space-between',
          paddingHorizontal: dimens.screenPadding,
          paddingTop: dimens.spacingSmall,
          paddingBottom: dimens.screenPadding + insets.bottom,
        }}
      >
        <View>
          <Text style={[typography.labelMedium, { color: colors.textMuted }]}>
            Assalaamu'alaikum wa rahmatullahi wa barakaatuh
          </Text>
          <Text style={[typography.headlineMedium, { color: colors.textPrimary, fontFamily: AumoFontFamily.bold, marginTop: 2 }]}>
            {greeting}
          </Text>
        </View>

        <View style={[row, { flex: 0.9, marginVertical: 4 }]}>
          <HeroCard item={dashboard} style={{ flex: 1 }} />
          <HeroCard item={reports} style={{ flex: 1 }} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: dimens.spacingSmall, marginVertical: 2 }}>
          <Text style={[typography.labelSmall, { color: colors.textMuted, fontFamily: AumoFontFamily.bold, letterSpacing: 1.2 }]}>
            MAIN MENU
          </Text>
          <View style={{ width: 24, height: 1, backgroundColor: 'rgba(156,143,166,0.15)' }} />
        </View>

        <View style={{ flex: 1.1, gap: 10, paddingTop: 2 }}>
          <View style={row}>
            <BentoCard item={journalEntry} style={{ flex: 1 }} />
            <BentoCard item={generalJournal} style={{ flex: 1 }} />
          </View>
          <View style={row}>
            <BentoCard item={periods} style={{ flex: 1 }} />
            <BentoCard item={coa} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </View>
  );
}
