import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import LessonPlayer from '../../LessonPlayer';
import { findLesson } from '../../content';
import { useProgress } from '../../components/ProgressProvider';

export default function LessonScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { progress, saveProgress } = useProgress();
  const lesson = findLesson(id);

  if (!lesson) {
    return (
      <View style={styles.content}>
        <Text style={styles.muted}>Урок не найден.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        progress={progress}
        onProgress={saveProgress}
        onExit={() => router.back()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32
  },
  muted: {
    color: '#667085'
  }
});
