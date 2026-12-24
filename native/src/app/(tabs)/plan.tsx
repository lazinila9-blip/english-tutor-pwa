import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useProgress, ProgressState } from '../../components/ProgressProvider';
import {
  diagnosticLabels,
  learningStages,
  weekDays,
  getStageProgress,
  setSchedule
} from '../../../../plan.js';

type Stage = {
  id: string;
  title: string;
  weeks: string;
  description: string;
  toeflGoal: string;
  lessonIds: string[];
};

export default function PlanScreen() {
  const router = useRouter();
  const { progress, saveProgress } = useProgress();
  const diagnostic = progress.diagnostic;
  const stages = learningStages as Stage[];
  const days = weekDays as { id: number; label: string }[];
  const labels = diagnosticLabels as Record<string, string>;
  const levelLabel = diagnostic ? labels[diagnostic.level] || diagnostic.level : 'не определён';

  const toggleDay = (day: number) => {
    const nextDays = progress.schedule.includes(day)
      ? progress.schedule.filter((item) => item !== day)
      : [...progress.schedule, day];
    saveProgress(setSchedule(progress, nextDays) as ProgressState);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ЛИЧНЫЙ ПЛАН</Text>
      <Text style={styles.title}>План обучения</Text>
      <Text style={styles.subtitle}>Диагностика уровня, дни практики и маршрут до TOEFL 100+.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ваш уровень</Text>
        <Text style={styles.muted}>
          {diagnostic
            ? `Уровень: ${levelLabel} · результат ${diagnostic.score} из ${diagnostic.total}`
            : 'Пройдите короткую диагностику, чтобы определить уровень.'}
        </Text>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: 'diagnostic-level' } })}
        >
          <Text style={styles.primaryButtonText}>{diagnostic ? 'Пройти заново' : 'Пройти диагностику'}</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Дни недели</Text>
        <Text style={styles.muted}>Выберите дни, когда вы хотите заниматься.</Text>
        <View style={styles.dayGrid}>
          {days.map((day) => {
            const active = progress.schedule.includes(day.id);
            return (
              <Pressable
                key={day.id}
                style={[styles.day, active && styles.dayActive]}
                onPress={() => toggleDay(day.id)}
              >
                <Text style={[styles.dayText, active && styles.dayTextActive]}>{day.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Text style={styles.sectionTitle}>План по модулям</Text>
      {stages.map((stage) => {
        const stageProgress = getStageProgress(progress, stage);
        return (
          <View key={stage.id} style={styles.stageCard}>
            <View style={styles.stageHeader}>
              <Text style={styles.stageTitle}>{stage.title}</Text>
              <Text style={styles.stageWeeks}>{stage.weeks}</Text>
            </View>
            <Text style={styles.muted}>{stage.description}</Text>
            <Text style={styles.stageGoal}>Цель: {stage.toeflGoal}</Text>
            {stageProgress.total > 0 ? (
              <View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${stageProgress.percent}%` }]} />
                </View>
                <Text style={styles.stageMeta}>{stageProgress.completed} / {stageProgress.total} уроков</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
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
  card: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  cardTitle: {
    marginBottom: 8,
    color: '#172033',
    fontSize: 18,
    fontWeight: '800'
  },
  muted: {
    color: '#667085',
    fontSize: 14
  },
  primaryButton: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#4f46e5'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    textAlign: 'center'
  },
  dayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14
  },
  day: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e4e7ec',
    backgroundColor: '#ffffff'
  },
  dayActive: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff'
  },
  dayText: {
    color: '#667085',
    fontWeight: '700'
  },
  dayTextActive: {
    color: '#4f46e5'
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 12,
    color: '#172033',
    fontSize: 22,
    fontWeight: '800'
  },
  stageCard: {
    marginBottom: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  stageTitle: {
    flex: 1,
    color: '#172033',
    fontSize: 17,
    fontWeight: '800'
  },
  stageWeeks: {
    color: '#667085',
    fontSize: 12
  },
  stageGoal: {
    marginTop: 8,
    color: '#4f46e5',
    fontWeight: '700'
  },
  progressTrack: {
    height: 8,
    marginTop: 12,
    overflow: 'hidden',
    borderRadius: 999,
    backgroundColor: '#e4e7ec'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#14b8a6'
  },
  stageMeta: {
    marginTop: 6,
    color: '#667085',
    fontSize: 12
  }
});
