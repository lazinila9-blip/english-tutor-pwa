export function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDay(key, amount) {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function createProgress() {
  return {
    completed: {},
    activity: {},
    dailyGoal: 3,
    diagnostic: null,
    schedule: [1, 2, 3, 4, 5]
  };
}

export function normalizeProgress(value) {
  const base = createProgress();
  if (!value || typeof value !== 'object') {
    return base;
  }
  return {
    completed: value.completed && typeof value.completed === 'object' ? value.completed : {},
    activity: value.activity && typeof value.activity === 'object' ? value.activity : {},
    dailyGoal: Number.isFinite(value.dailyGoal)
      ? Math.min(10, Math.max(1, value.dailyGoal))
      : base.dailyGoal,
    diagnostic: value.diagnostic ?? null,
    schedule: Array.isArray(value.schedule) ? value.schedule : base.schedule
  };
}

export function completeLesson(progress, lesson, date = new Date()) {
  const key = dayKey(date);
  const previousLessons = progress.activity[key] || [];
  const dailyLessons = previousLessons.includes(lesson.id)
    ? previousLessons
    : [...previousLessons, lesson.id];
  return {
    ...progress,
    completed: {
      ...progress.completed,
      [lesson.id]: {
        score: lesson.score,
        total: lesson.total,
        completedAt: key
      }
    },
    activity: {
      ...progress.activity,
      [key]: dailyLessons
    }
  };
}

export function getTodayCount(progress, date = new Date()) {
  return progress.activity[dayKey(date)]?.length || 0;
}

export function getStreak(progress, date = new Date()) {
  const activeDays = new Set(
    Object.keys(progress.activity).filter((key) => progress.activity[key]?.length > 0)
  );
  let cursor = dayKey(date);
  if (!activeDays.has(cursor)) {
    cursor = shiftDay(cursor, -1);
    if (!activeDays.has(cursor)) {
      return 0;
    }
  }
  let streak = 0;
  while (activeDays.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

export function getCompletedCount(progress) {
  return Object.keys(progress.completed).length;
}

export function getAverageScore(progress) {
  const lessons = Object.values(progress.completed);
  if (!lessons.length) {
    return 0;
  }
  const score = lessons.reduce((sum, lesson) => sum + lesson.score, 0);
  const total = lessons.reduce((sum, lesson) => sum + lesson.total, 0);
  return total ? Math.round((score / total) * 100) : 0;
}

export function setDailyGoal(progress, goal) {
  return {
    ...progress,
    dailyGoal: Math.min(10, Math.max(1, goal))
  };
}
