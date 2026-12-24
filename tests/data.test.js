import test from 'node:test';
import assert from 'node:assert/strict';
import { modules, lessons, getModule, getLesson } from '../data.js';

test('module and lesson ids are unique', () => {
  const moduleIds = modules.map((module) => module.id);
  const lessonIds = lessons.map((lesson) => lesson.id);
  assert.equal(new Set(moduleIds).size, moduleIds.length);
  assert.equal(new Set(lessonIds).size, lessonIds.length);
});

test('every module contains lessons', () => {
  for (const module of modules) {
    assert.ok(module.lessons.length > 0);
  }
});

test('every lesson has valid steps', () => {
  for (const lesson of lessons) {
    assert.ok(lesson.steps.length >= 2);
    assert.ok(lesson.duration > 0);
    for (const step of lesson.steps) {
      assert.ok(step.question);
      if (step.type === 'choice') {
        assert.ok(step.options.length >= 2);
        assert.ok(Number.isInteger(step.answer));
        assert.ok(step.answer >= 0 && step.answer < step.options.length);
      } else if (step.type === 'text') {
        assert.ok(step.answers.length > 0);
      } else if (step.type === 'open') {
        assert.ok(step.modelAnswer);
      } else {
        assert.fail(`Unknown step type: ${step.type}`);
      }
      assert.ok(step.explanation);
    }
  }
});

test('lessons include their module metadata', () => {
  const lesson = getLesson('grammar-present-simple');
  assert.equal(lesson.moduleId, 'grammar');
  assert.equal(lesson.moduleTitle, 'Грамматика');
  assert.equal(getModule('grammar').id, 'grammar');
});

test('reading lessons include articles and glossaries', () => {
  const readingLessons = lessons.filter((lesson) => lesson.article);
  assert.ok(readingLessons.length >= 2);
  for (const lesson of readingLessons) {
    assert.ok(lesson.article.paragraphs.length > 0);
    assert.ok(lesson.article.glossary.length > 0);
  }
});
