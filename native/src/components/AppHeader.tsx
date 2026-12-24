import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { getStreak } from '../../../progress.js';
import { useProgress } from './ProgressProvider';

export default function AppHeader() {
  const router = useRouter();
  const { progress } = useProgress();
  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.push('/')}>
        <Text style={styles.brand}>EconLingua</Text>
      </Pressable>
      <Text style={styles.streak}>🔥 {getStreak(progress)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14
  },
  brand: {
    color: '#172033',
    fontSize: 20,
    fontWeight: '800'
  },
  streak: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    color: '#172033',
    fontWeight: '700',
    overflow: 'hidden'
  }
});
