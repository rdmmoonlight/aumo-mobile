import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TablerIcon } from '../ui/components/TablerIcon';
import type { TablerIconName } from '../ui/icons/TablerIcons';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';

export type HomeMenuItem = { title: string; subtitle: string; icon: TablerIconName; onClick: () => void };
type Props = { item: HomeMenuItem; style?: StyleProp<ViewStyle> };

// Kartu besar bergradasi (Dashboard dan Reports), padanan HeroDashboardCard.
export function HeroCard({ item, style }: Props) {
  const { colors, typography } = useTheme();
  const glass = { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' } as const;
  return (
    <Pressable
      onPress={item.onClick}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.subtitle}`}
      style={[{ borderRadius: 20, overflow: 'hidden' }, style]}
    >
      <LinearGradient
        colors={[colors.primary, '#1E3A5F', colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, padding: 12, justifyContent: 'space-between' }}
      >
        {/* Blob dekoratif */}
        <View style={{ position: 'absolute', width: 100, height: 100, borderRadius: 50, left: 72, top: -18, backgroundColor: 'rgba(255,255,255,0.08)' }} />
        <View style={{ position: 'absolute', width: 70, height: 70, borderRadius: 35, left: -8, top: 62, backgroundColor: 'rgba(255,255,255,0.06)' }} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={[glass, { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' }]}>
            <TablerIcon name={item.icon} size={20} color="#FFFFFF" />
          </View>
          <View style={[glass, { width: 24, height: 24, borderRadius: 12 }]}>
            <TablerIcon name="chevronRight" size={14} color="#FFFFFF" />
          </View>
        </View>
        <View>
          <Text style={[typography.titleMedium, { color: '#FFFFFF', fontFamily: AumoFontFamily.bold }]}>{item.title}</Text>
          <Text numberOfLines={2} style={[typography.labelSmall, { color: 'rgba(255,255,255,0.75)', marginTop: 2 }]}>
            {item.subtitle}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

// Kartu menu kecil pada grid 2x2, padanan BentoCard.
export function BentoCard({ item, style }: Props) {
  const { colors, typography } = useTheme();
  return (
    <Pressable
      onPress={item.onClick}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.subtitle}`}
      style={[
        {
          padding: 12,
          justifyContent: 'space-between',
          borderRadius: 18,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.06)',
          backgroundColor: colors.surface,
        },
        style,
      ]}
    >
      <View style={{ width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(82,51,99,0.1)' }}>
        <TablerIcon name={item.icon} size={18} color={colors.primary} />
      </View>
      <View>
        <Text style={[typography.titleSmall, { color: colors.textPrimary, fontFamily: AumoFontFamily.bold }]}>{item.title}</Text>
        <Text numberOfLines={1} style={[typography.labelSmall, { color: colors.textMuted, marginTop: 2 }]}>
          {item.subtitle}
        </Text>
      </View>
    </Pressable>
  );
}
