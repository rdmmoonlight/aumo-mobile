import React from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { AumoFontFamily } from '../theme/fonts';
import { useTheme } from '../theme/ThemeProvider';

export type PickerOption = { key: string; label: string };

type Props = {
  title: string;
  options: PickerOption[];
  selectedKey?: string | null;
  onSelect: (key: string) => void;
  onDismiss: () => void;
};

// Pengganti ExposedDropdownMenuBox (Kotlin): daftar pilihan dalam dialog. Dipasang
// bersyarat oleh layar. Latar dan teks diset eksplisit agar daftar selalu terbaca.
export function OptionPickerModal({ title, options, selectedKey, onSelect, onDismiss }: Props) {
  const { colors, typography, dimens } = useTheme();
  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
      <Pressable
        onPress={onDismiss}
        style={{ flex: 1, justifyContent: 'center', padding: dimens.screenPadding, backgroundColor: 'rgba(0,0,0,0.6)' }}
      >
        <Pressable
          style={{ maxHeight: '70%', borderRadius: 16, backgroundColor: colors.surfaceElevated, paddingVertical: dimens.spacingSmall }}
        >
          <Text
            style={[
              typography.labelMedium,
              { color: colors.textMuted, fontFamily: AumoFontFamily.bold, padding: dimens.spacingLarge },
            ]}
          >
            {title}
          </Text>
          <FlatList
            data={options}
            keyExtractor={(option) => option.key}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => onSelect(item.key)}
                accessibilityRole="button"
                style={{ minHeight: dimens.buttonHeight, justifyContent: 'center', paddingHorizontal: dimens.spacingLarge }}
              >
                <View>
                  <Text
                    style={[
                      typography.bodyMedium,
                      { color: item.key === selectedKey ? colors.primary : colors.textPrimary },
                      item.key === selectedKey && { fontFamily: AumoFontFamily.bold },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
