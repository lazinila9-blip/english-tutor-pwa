import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Reader from '../../Reader';

export default function ReaderScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Reader />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32
  }
});
