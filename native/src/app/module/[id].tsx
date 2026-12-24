import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { findModule } from '../../content';
import { useProgress } from '../../components/ProgressProvider';

export default function ModuleScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { progress } = useProgress();
  const module = findModule(id);

  if (!module) {
    return (
      <View style={styles.content}>
        <Text style={styles.muted}>Модуль не найден.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.backLink}>← Назад</Text>
      </Pressable>
      <Text style={styles.moduleIcon}>{module.icon}</Text>
      <Text style={styles.title}>{module.title}</Text>
      <Text style={styles.subtitle}>{module.description}</Text>
      <View>
        {module.lessons.map((lesson) => {
          const result = progress.completed[lesson.id];
          const score = result?.total ? Math.round((result.score / result.total) * 100) : null;
          return (
            <Pressable
              key={lesson.id}
              style={styles.lessonRow}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
            >
              <Text style={styles.lessonStatus}>{result ? '✓' : '→'}</Text>
              <View style={styles.lessonInfo}>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                <Text style={styles.muted}>
                  {lesson.description} · {lesson.duration} мин{score !== null ? ` · ${score}%` : ''}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32
  },
  backLink: {
    marginTop: 8,
    color: '#4f46e5',
    fontWeight: '700'
  },
  moduleIcon: {
    marginTop: 16,
    fontSize: 42
  },
  title: {
    marginTop: 10,
    color: '#172033',
    fontSize: 28,
    fontWeight: '800'
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    color: '#667085',
    fontSize: 15
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  lessonStatus: {
    width: 38,
    height: 38,
    lineHeight: 38,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    color: '#4f46e5',
    textAlign: 'center',
    fontWeight: '800'
  },
  lessonInfo: {
    flex: 1
  },
  lessonTitle: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '700'
  },
  muted: {
    color: '#667085',
    fontSize: 13
  }
});
