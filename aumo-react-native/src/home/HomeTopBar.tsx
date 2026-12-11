import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TablerIcon } from '../ui/components/TablerIcon';
import { AumoFontFamily } from '../ui/theme/fonts';
import { useTheme } from '../ui/theme/ThemeProvider';

type Props = { isDbConnected: boolean; onSettingsClick: () => void };

// Padanan PremiumTopBar: nama app, pil status koneksi server, dan tombol Pengaturan.
// Pil memakai warna tetap (hijau/kuning) seperti di Kotlin.
export function HomeTopBar({ isDbConnected, onSettingsClick }: Props) {
  const { colors, typography, dimens } = useTheme();
  const insets = useSafeAreaInsets();
  const blink = useRef(new Animated.Value(0.3)).current;

  // Titik berkedip (0.3 ke 1, 700 ms bolak-balik) selama server belum tersambung.
  useEffect(() => {
    if (isDbConnected) {
      blink.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 0.3, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isDbConnected, blink]);

  const pill = isDbConnected
    ? { bg: '#DCFCE7', border: 'rgba(134,239,172,0.5)', dot: '#16A34A', text: '#15803D', label: 'Connected' }
    : { bg: '#FFF8E1', border: '#FFE082', dot: '#FFC107', text: '#8D6E00', label: 'Waking up server...' };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: insets.top + dimens.spacingSmall,
        paddingBottom: dimens.spacingSmall,
        paddingHorizontal: 20,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typography.titleMedium, { color: colors.textPrimary, fontFamily: AumoFontFamily.bold }]}>
          Aumo Finance
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            marginTop: 2,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 100,
            borderWidth: 1,
            borderColor: pill.border,
            backgroundColor: pill.bg,
          }}
        >
          <Animated.View
            style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: pill.dot, opacity: isDbConnected ? 1 : blink }}
          />
          <Text style={[typography.labelSmall, { color: pill.text, fontFamily: AumoFontFamily.bold, marginLeft: 4 }]}>
            {pill.label}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onSettingsClick}
        accessibilityRole="button"
        accessibilityLabel="Pengaturan"
        hitSlop={6}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.06)',
          backgroundColor: colors.surfaceElevated,
        }}
      >
        <TablerIcon name="settings" size={dimens.iconSmall} />
      </Pressable>
    </View>
  );
}
