import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <View style={styles.badge}>
          <View style={styles.dot} />
          <Text style={styles.badgeText}>ONLINE</Text>
        </View>
        <Text style={styles.title}>Aumo React Native</Text>
        <Text style={styles.subtitle}>Is Online</Text>
      </View>
      <Text style={styles.footer}>Aumo Mobile · React Native</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064E3B',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 24,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34D399', marginRight: 8 },
  badgeText: { color: '#6EE7B7', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#F8FAFC', fontSize: 34, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#34D399', fontSize: 34, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  footer: { color: '#64748B', fontSize: 12, textAlign: 'center', paddingBottom: 20 },
});
