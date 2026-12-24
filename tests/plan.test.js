import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDiagnosticLevel,
  setDiagnostic,
  setSchedule,
  getStageProgress,
  learningStages,
  weekDays
} from '../plan.js';
import { createProgress, normalizeProgress } from '../progress.js';

test('diagnostic level maps score to a level', () => {
  assert.equal(getDiagnosticLevel(0, 5), 'beginner');
  assert.equal(getDiagnosticLevel(3, 5), 'intermediate');
  assert.equal(getDiagnosticLevel(4, 5), 'advanced');
  assert.equal(getDiagnosticLevel(0, 0), 'beginner');
});

test('schedule keeps valid unique days in order', () => {
  const progress = setSchedule(createProgress(), [3, 1, 3, 9, 2.5]);
  assert.deepEqual(progress.schedule, [1, 3]);
});

test('diagnostic result is stored in progress', () => {
  const diagnostic = {
    level: 'intermediate',
    score: 3,
    total: 5,
    completedAt: '2026-01-15'
  };
  const progress = setDiagnostic(createProgress(), diagnostic);
  assert.deepEqual(progress.diagnostic, diagnostic);
});

test('stage progress counts completed lessons', () => {
  const stage = { lessonIds: ['lesson-a', 'lesson-b'] };
  const progress = createProgress();
  progress.completed['lesson-a'] = { score: 1, total: 1, completedAt: '2026-01-15' };
  assert.deepEqual(getStageProgress(progress, stage), {
    completed: 1,
    total: 2,
    percent: 50
  });
  assert.deepEqual(getStageProgress(progress, { lessonIds: [] }), {
    completed: 0,
    total: 0,
    percent: 0
  });
});

test('plan content is complete', () => {
  assert.ok(learningStages.length >= 4);
  assert.equal(weekDays.length, 7);
  for (const stage of learningStages) {
    assert.ok(stage.title);
    assert.ok(stage.toeflGoal);
  }
});

test('normalizeProgress preserves plan settings', () => {
  const diagnostic = { level: 'advanced', score: 5, total: 5, completedAt: '2026-01-15' };
  const progress = normalizeProgress({ diagnostic, schedule: [6, 7] });
  assert.deepEqual(progress.diagnostic, diagnostic);
  assert.deepEqual(progress.schedule, [6, 7]);
  assert.deepEqual(normalizeProgress({ schedule: 'invalid' }).schedule, [1, 2, 3, 4, 5]);
});
