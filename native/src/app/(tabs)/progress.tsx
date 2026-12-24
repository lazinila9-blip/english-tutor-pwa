import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { contentLessons } from '../../content';
import { useProgress, ProgressState } from '../../components/ProgressProvider';
import { getStreak, getCompletedCount, getAverageScore, createProgress } from '../../../../progress.js';

export default function ProgressScreen() {
  const router = useRouter();
  const { progress, saveProgress } = useProgress();
  const completedLessons = contentLessons.filter((lesson) => progress.completed[lesson.id]);

  const resetProgress = () => {
    Alert.alert('Сбросить прогресс?', 'Все результаты на устройстве будут удалены.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Сбросить', style: 'destructive', onPress: () => saveProgress(createProgress() as ProgressState) }
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ВАША СТАТИСТИКА</Text>
      <Text style={styles.title}>Прогресс</Text>
      <Text style={styles.subtitle}>Результаты хранятся на вашем устройстве.</Text>
      <View style={styles.statsRow}>
        <Stat icon="🔥" value={getStreak(progress)} label="дней подряд" />
        <Stat icon="✅" value={getCompletedCount(progress)} label="уроков" />
        <Stat icon="🎯" value={`${getAverageScore(progress)}%`} label="результат" />
      </View>
      <Text style={styles.sectionTitle}>Завершённые уроки</Text>
      {completedLessons.length === 0 ? (
        <Text style={styles.muted}>Пока пусто. Завершите первый урок.</Text>
      ) : (
        completedLessons.map((lesson) => {
          const result = progress.completed[lesson.id];
          const score = result.total ? Math.round((result.score / result.total) * 100) : 100;
          return (
            <Pressable
              key={lesson.id}
              style={styles.lessonRow}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
            >
              <Text style={styles.lessonStatusDone}>✓</Text>
              <View style={styles.lessonInfo}>
                <Text style={styles.lessonTitle}>{lesson.title}</Text>
                <Text style={styles.muted}>{lesson.moduleTitle} · {score}%</Text>
              </View>
            </Pressable>
          );
        })
      )}
      <Pressable style={styles.dangerButton} onPress={resetProgress}>
        <Text style={styles.dangerButtonText}>Сбросить прогресс</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ icon, value, label }: { icon: string; value: string | number; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32
  },
  eyebrow: {
    marginTop: 8,
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2
  },
  title: {
    marginTop: 8,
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
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 22
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  statIcon: {
    fontSize: 20
  },
  statValue: {
    marginTop: 6,
    color: '#172033',
    fontSize: 20,
    fontWeight: '800'
  },
  statLabel: {
    color: '#667085',
    fontSize: 11
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 12,
    color: '#172033',
    fontSize: 22,
    fontWeight: '800'
  },
  muted: {
    color: '#667085',
    fontSize: 14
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
  lessonStatusDone: {
    width: 38,
    height: 38,
    lineHeight: 38,
    borderRadius: 12,
    backgroundColor: '#ecfdf3',
    color: '#15803d',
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
  dangerButton: {
    marginTop: 24,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fecdca'
  },
  dangerButtonText: {
    color: '#b42318',
    fontWeight: '700',
    textAlign: 'center'
  }
});
