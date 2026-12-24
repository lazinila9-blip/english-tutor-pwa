import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProgressProvider } from '../components/ProgressProvider';
import AppHeader from '../components/AppHeader';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <View style={styles.root}>
          <StatusBar style="dark" />
          <AppHeader />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#f5f7fb' }
            }}
          />
        </View>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f5f7fb'
  }
});
