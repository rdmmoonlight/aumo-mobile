import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/routes';
import { ScreenTopBar } from '../../ui/components/ScreenTopBar';
import { TablerIcon } from '../../ui/components/TablerIcon';
import type { TablerIconName } from '../../ui/icons/TablerIcons';
import { AumoFontFamily } from '../../ui/theme/fonts';
import { useTheme } from '../../ui/theme/ThemeProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'ReportsMenu'>;
type MenuItem = { title: string; icon: TablerIconName; route: keyof RootStackParamList };
type MenuSection = { title: string; items: MenuItem[] };

// Isi kotak "Reports" di Home (ReportsMenuActivity.kt). General Journal tidak ada di
// sini karena punya kotak sendiri di Home.
const SECTIONS: MenuSection[] = [
  {
    title: 'General Ledgers',
    items: [
      { title: 'General Ledger \u2014 Permanent', icon: 'buildingBank', route: 'GeneralLedgerPermanent' },
      { title: 'General Ledger \u2014 Temporary', icon: 'buildingBank', route: 'GeneralLedgerTemporary' },
    ],
  },
  {
    title: 'Trial Balances & Adjustments',
    items: [
      { title: 'Trial Balance', icon: 'scale', route: 'TrialBalances' },
      { title: 'Adjusting Journal', icon: 'book', route: 'AdjustingJournalReport' },
      { title: 'Adjusted Trial Balance', icon: 'scale', route: 'AdjustedTrialBalance' },
    ],
  },
  { title: 'Worksheet', items: [{ title: 'Worksheet', icon: 'layoutColumns', route: 'Worksheet' }] },
  {
    title: 'Financial Statements',
    items: [
      { title: 'Income Statement', icon: 'trendingUp', route: 'IncomeStatement' },
      { title: 'Retained Earnings Statement', icon: 'pigMoney', route: 'RetainedEarnings' },
      { title: 'Statement of Financial Position', icon: 'chartPie', route: 'FinancialPosition' },
      { title: 'Statement of Cash Flows', icon: 'cash', route: 'CashFlow' },
    ],
  },
  { title: 'Corrections', items: [{ title: 'Correcting Entry', icon: 'edit', route: 'CorrectingEntryPicker' }] },
  {
    title: 'Closing',
    items: [
      { title: 'Closing Journal', icon: 'receipt', route: 'ClosingJournal' },
      { title: 'Post-Closing Trial Balance', icon: 'scale', route: 'PostClosingTrialBalance' },
      { title: 'Reversing Journal', icon: 'book', route: 'ReversingJournalReport' },
    ],
  },
];

export function ReportsMenuScreen({ navigation }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenTopBar title="Reports" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: dimens.spacingLarge,
          paddingVertical: dimens.spacingSmall,
          paddingBottom: dimens.spacingLarge + insets.bottom,
          rowGap: 20,
        }}
      >
        {SECTIONS.map((section) => (
          <View key={section.title}>
            <Text style={[typography.labelMedium, { color: colors.textMuted, fontFamily: AumoFontFamily.bold }]}>
              {section.title.toUpperCase()}
            </Text>
            <View style={{ marginTop: dimens.spacingSmall, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.surface }}>
              {section.items.map((item, index) => (
                <View key={item.title}>
                  <Pressable
                    onPress={() => navigation.navigate(item.route as 'Home')}
                    accessibilityRole="button"
                    style={{ flexDirection: 'row', alignItems: 'center', padding: dimens.spacingLarge }}
                  >
                    <View style={{ marginRight: dimens.spacingLarge }}>
                      <TablerIcon name={item.icon} color={colors.primary} />
                    </View>
                    <Text style={[typography.bodyLarge, { color: colors.textPrimary, flex: 1 }]}>{item.title}</Text>
                    <TablerIcon name="chevronRight" color={colors.textMuted} />
                  </Pressable>
                  {index !== section.items.length - 1 && (
                    <View style={{ height: 1, marginLeft: 56, backgroundColor: 'rgba(74,46,89,0.4)' }} />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
