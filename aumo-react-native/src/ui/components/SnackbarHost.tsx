import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { Animated, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

// Padanan SnackbarMessageHost (Kotlin). Pesan masuk antrean dan tampil satu per satu.
// Durasi mengikuti Material 3: Short 4 detik, Long 10 detik.
export const SnackbarDuration = { short: 4000, long: 10000 } as const;

type SnackbarItem = { id: number; message: string; duration: number };

let queue: SnackbarItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return queue;
}

function showSnackbar(message: string, duration: number = SnackbarDuration.long) {
  queue = [...queue, { id: nextId++, message, duration }];
  emit();
}

function consume(id: number) {
  queue = queue.filter((item) => item.id !== id);
  emit();
}

const api = { showSnackbar };

// Dipakai layar untuk menampilkan pesan sukses atau gagal.
export function useSnackbar() {
  return api;
}

// Dipasang satu kali di akar aplikasi (App.tsx), di atas isi layar.
export function SnackbarHost() {
  const { colors, typography, dimens } = useTheme();
  const items = useSyncExternalStore(subscribe, getSnapshot);
  const current = items[0];
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!current) return;
    opacity.setValue(0);
    Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    const timer = setTimeout(() => consume(current.id), current.duration);
    return () => clearTimeout(timer);
  }, [current?.id]);

  if (!current) return null;

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: dimens.screenPadding }}
    >
      <Animated.View
        style={{
          opacity,
          minHeight: dimens.topAppBarHeight - dimens.spacingLarge,
          justifyContent: 'center',
          paddingHorizontal: dimens.spacingLarge,
          paddingVertical: dimens.spacingSmall,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surfaceElevated,
        }}
      >
        <Text style={[typography.bodyMedium, { color: colors.textPrimary }]}>{current.message}</Text>
      </Animated.View>
    </View>
  );
}
