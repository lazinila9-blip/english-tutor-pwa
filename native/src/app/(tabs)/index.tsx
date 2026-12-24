import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { contentModules, contentLessons } from '../../content';
import { useProgress } from '../../components/ProgressProvider';
import { getTodayCount, getStreak, getCompletedCount, getAverageScore } from '../../../../progress.js';

export default function HomeScreen() {
  const router = useRouter();
  const { progress, loaded } = useProgress();
  const nextLesson = contentLessons.find((lesson) => !progress.completed[lesson.id]) || contentLessons[0];
  const todayCount = getTodayCount(progress);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ЕЖЕДНЕВНАЯ ПРАКТИКА</Text>
      <Text style={styles.heroTitle}>Учитесь понемногу. Прогрессируйте каждый день.</Text>
      <Text style={styles.heroText}>Грамматика, экономика, научное чтение и TOEFL.</Text>
      <View style={styles.dailyCard}>
        <Text style={styles.dailyLabel}>Сегодня</Text>
        <Text style={styles.dailyValue}>{todayCount} / {progress.dailyGoal}</Text>
        <Text style={styles.dailyText}>уроков по плану</Text>
      </View>
      <Pressable
        style={styles.primaryButton}
        disabled={!loaded}
        onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id } })}
      >
        <Text style={styles.primaryButtonText}>
          {progress.completed[nextLesson.id] ? 'Повторить урок' : 'Начать урок'} · {nextLesson.title}
        </Text>
      </Pressable>
      <View style={styles.statsRow}>
        <Stat icon="🔥" value={getStreak(progress)} label="дней подряд" />
        <Stat icon="✅" value={getCompletedCount(progress)} label="уроков" />
        <Stat icon="🎯" value={`${getAverageScore(progress)}%`} label="результат" />
      </View>
      <Text style={styles.sectionTitle}>Ваши модули</Text>
      {contentModules.map((module) => {
        const completed = module.lessons.filter((lesson) => progress.completed[lesson.id]).length;
        return (
          <Pressable
            key={module.id}
            style={styles.moduleCard}
            onPress={() => router.push({ pathname: '/module/[id]', params: { id: module.id } })}
          >
            <Text style={styles.moduleIcon}>{module.icon}</Text>
            <View style={styles.moduleBody}>
              <Text style={styles.moduleTitle}>{module.title}</Text>
              <Text style={styles.muted}>{module.description}</Text>
              <Text style={styles.moduleMeta}>{completed} / {module.lessons.length} уроков</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </Pressable>
        );
      })}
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
  heroTitle: {
    marginTop: 8,
    color: '#172033',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.8
  },
  heroText: {
    marginTop: 10,
    marginBottom: 16,
    color: '#667085',
    fontSize: 16
  },
  dailyCard: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#312e81'
  },
  dailyLabel: {
    color: '#c7d2fe',
    fontWeight: '700'
  },
  dailyValue: {
    marginTop: 6,
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800'
  },
  dailyText: {
    color: '#e0e7ff'
  },
  primaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#4f46e5'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    textAlign: 'center'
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
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  moduleIcon: {
    fontSize: 28
  },
  moduleBody: {
    flex: 1
  },
  moduleTitle: {
    color: '#172033',
    fontSize: 17,
    fontWeight: '800'
  },
  moduleMeta: {
    marginTop: 6,
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '700'
  },
  muted: {
    color: '#667085',
    fontSize: 13
  },
  arrow: {
    color: '#4f46e5',
    fontSize: 20,
    fontWeight: '800'
  }
});
