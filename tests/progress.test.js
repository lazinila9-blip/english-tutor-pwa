import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createProgress,
  normalizeProgress,
  completeLesson,
  getTodayCount,
  getStreak,
  getCompletedCount,
  getAverageScore,
  setDailyGoal,
  dayKey
} from '../progress.js';

const today = new Date(2026, 0, 15, 12);
const yesterday = new Date(2026, 0, 14, 12);
const lesson = { id: 'lesson-a', score: 2, total: 3 };

test('dayKey uses the local calendar date', () => {
  assert.equal(dayKey(today), '2026-01-15');
});

test('completeLesson saves the result and daily activity', () => {
  const progress = completeLesson(createProgress(), lesson, today);
  assert.equal(getTodayCount(progress, today), 1);
  assert.equal(getCompletedCount(progress), 1);
  assert.deepEqual(progress.completed['lesson-a'], {
    score: 2,
    total: 3,
    completedAt: '2026-01-15'
  });
});

test('repeating a lesson on the same day does not increase the daily count', () => {
  let progress = completeLesson(createProgress(), lesson, today);
  progress = completeLesson(progress, { ...lesson, score: 3 }, today);
  assert.equal(getTodayCount(progress, today), 1);
  assert.equal(progress.completed['lesson-a'].score, 3);
});

test('streak counts consecutive active days', () => {
  let progress = completeLesson(createProgress(), lesson, today);
  progress = completeLesson(progress, { ...lesson, id: 'lesson-b' }, yesterday);
  assert.equal(getStreak(progress, today), 2);
});

test('streak can continue from yesterday', () => {
  const progress = completeLesson(createProgress(), lesson, yesterday);
  assert.equal(getStreak(progress, today), 1);
});

test('streak is zero when the previous days are inactive', () => {
  const twoDaysAgo = new Date(2026, 0, 13, 12);
  const progress = completeLesson(createProgress(), lesson, twoDaysAgo);
  assert.equal(getStreak(progress, today), 0);
});

test('average score uses all graded answers', () => {
  let progress = createProgress();
  progress = completeLesson(progress, { id: 'lesson-a', score: 2, total: 2 }, today);
  progress = completeLesson(progress, { id: 'lesson-b', score: 1, total: 2 }, today);
  assert.equal(getAverageScore(progress), 75);
});

test('daily goal is clamped to a valid range', () => {
  assert.equal(setDailyGoal(createProgress(), 0).dailyGoal, 1);
  assert.equal(setDailyGoal(createProgress(), 20).dailyGoal, 10);
});

test('invalid stored progress is normalized', () => {
  assert.deepEqual(normalizeProgress(null), createProgress());
});
