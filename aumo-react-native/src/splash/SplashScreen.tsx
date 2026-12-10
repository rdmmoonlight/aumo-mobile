import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/routes';
import { useSplash } from './useSplash';

// Splash penuh (logo + atribusi), latar putih dengan gambar di tengah, sama seperti
// SplashScreen.kt. Ini satu-satunya layar berlatar terang.
export function SplashScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Splash'>) {
  // replace: Splash keluar dari riwayat sehingga tombol kembali tidak membukanya lagi.
  useSplash((destination) => navigation.replace(destination));

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/splash_screen.png')}
        resizeMode="contain"
        style={styles.image}
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  image: { flex: 1, width: '100%', height: '100%' },
});
