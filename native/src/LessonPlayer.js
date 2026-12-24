import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { completeLesson, dayKey } from '../../progress.js';
import { getDiagnosticLevel, setDiagnostic } from '../../plan.js';

function createSession(lesson) {
  return {
    stepIndex: 0,
    selected: null,
    text: '',
    checked: false,
    isCorrect: false,
    openRevealed: false,
    score: 0,
    gradedTotal: 0,
    finished: false
  };
}

function normalizeAnswer(value) {
  return value.trim().toLowerCase().replace(/[.!?]+$/g, '').replace(/\s+/g, ' ');
}

export default function LessonPlayer({ lesson, progress, onProgress, onExit }) {
  const [session, setSession] = useState(() => createSession(lesson));
  const step = lesson.steps[session.stepIndex];

  const checkAnswer = () => {
    setSession((previous) => {
      let isCorrect = false;
      if (step.type === 'choice') {
        isCorrect = previous.selected === step.answer;
      } else if (step.type === 'text') {
        isCorrect = step.answers.some((answer) => normalizeAnswer(answer) === normalizeAnswer(previous.text));
      }
      return {
        ...previous,
        checked: true,
        isCorrect,
        score: previous.score + (isCorrect ? 1 : 0),
        gradedTotal: previous.gradedTotal + 1
      };
    });
  };

  const nextStep = () => {
    if (session.stepIndex < lesson.steps.length - 1) {
      setSession((previous) => ({
        ...previous,
        stepIndex: previous.stepIndex + 1,
        selected: null,
        text: '',
        checked: false,
        isCorrect: false,
        openRevealed: false
      }));
      return;
    }
    let nextProgress = completeLesson(progress, {
      id: lesson.id,
      score: session.score,
      total: session.gradedTotal
    });
    if (lesson.id === 'diagnostic-level') {
      nextProgress = setDiagnostic(nextProgress, {
        level: getDiagnosticLevel(session.score, session.gradedTotal),
        score: session.score,
        total: session.gradedTotal,
        completedAt: dayKey()
      });
    }
    onProgress(nextProgress);
    setSession((previous) => ({ ...previous, finished: true }));
  };

  if (session.finished) {
    const percent = session.gradedTotal ? Math.round((session.score / session.gradedTotal) * 100) : 100;
    return (
      <View style={styles.completion}>
        <Text style={styles.completionIcon}>🎉</Text>
        <Text style={styles.completionTitle}>Урок завершён!</Text>
        <Text style={styles.completionText}>{lesson.title}</Text>
        <View style={styles.scoreCard}>
          <Text style={styles.scoreValue}>{percent}%</Text>
          <Text style={styles.scoreLabel}>результат</Text>
        </View>
        <Pressable style={styles.primaryButton} onPress={onExit}>
          <Text style={styles.primaryButtonText}>К модулю</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => setSession(createSession(lesson))}>
          <Text style={styles.secondaryButtonText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  const renderChoice = () => (
    <View>
      <Text style={styles.question}>{step.question}</Text>
      {step.options.map((option, index) => {
        let optionStyle = styles.option;
        if (session.checked && index === step.answer) {
          optionStyle = [styles.option, styles.optionCorrect];
        } else if (session.checked && index === session.selected) {
          optionStyle = [styles.option, styles.optionWrong];
        } else if (!session.checked && index === session.selected) {
          optionStyle = [styles.option, styles.optionSelected];
        }
        return (
          <Pressable
            key={option}
            style={optionStyle}
            disabled={session.checked}
            onPress={() => setSession((previous) => ({ ...previous, selected: index }))}
          >
            <Text style={styles.optionLetter}>{String.fromCharCode(65 + index)}</Text>
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}
      {session.checked ? (
        <View>
          <Feedback correct={session.isCorrect} explanation={step.explanation} />
          <NextButton last={session.stepIndex === lesson.steps.length - 1} onPress={nextStep} />
        </View>
      ) : (
        <Pressable style={[styles.primaryButton, session.selected === null && styles.disabled]} disabled={session.selected === null} onPress={checkAnswer}>
          <Text style={styles.primaryButtonText}>Проверить</Text>
        </Pressable>
      )}
    </View>
  );

  const renderText = () => (
    <View>
      <Text style={styles.question}>{step.question}</Text>
      <TextInput
        style={styles.input}
        value={session.text}
        onChangeText={(text) => setSession((previous) => ({ ...previous, text }))}
        placeholder={step.placeholder || 'Type your answer…'}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!session.checked}
      />
      {session.checked ? (
        <View>
          <Feedback correct={session.isCorrect} explanation={step.explanation} />
          <NextButton last={session.stepIndex === lesson.steps.length - 1} onPress={nextStep} />
        </View>
      ) : (
        <Pressable style={[styles.primaryButton, !session.text.trim() && styles.disabled]} disabled={!session.text.trim()} onPress={checkAnswer}>
          <Text style={styles.primaryButtonText}>Проверить</Text>
        </Pressable>
      )}
    </View>
  );

  const renderOpen = () => (
    <View>
      <Text style={styles.question}>{step.question}</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={session.text}
        onChangeText={(text) => setSession((previous) => ({ ...previous, text }))}
        placeholder={step.placeholder || 'Write your answer…'}
        multiline
        editable={!session.openRevealed}
      />
      {session.openRevealed ? (
        <View>
          <View style={styles.modelAnswer}>
            <Text style={styles.modelLabel}>ОБРАЗЕЦ ОТВЕТА</Text>
            <Text style={styles.modelText}>{step.modelAnswer}</Text>
          </View>
          <Feedback correct explanation={step.explanation} />
          <NextButton last={session.stepIndex === lesson.steps.length - 1} onPress={nextStep} />
        </View>
      ) : (
        <Pressable style={[styles.secondaryButton, !session.text.trim() && styles.disabled]} disabled={!session.text.trim()} onPress={() => setSession((previous) => ({ ...previous, openRevealed: true }))}>
          <Text style={styles.secondaryButtonText}>Показать образец ответа</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View>
      <View style={styles.lessonTop}>
        <Pressable onPress={onExit}>
          <Text style={styles.backLink}>← К модулю</Text>
        </Pressable>
        <Text style={styles.stepCount}>{session.stepIndex + 1} / {lesson.steps.length}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${(session.stepIndex / lesson.steps.length) * 100}%` }]} />
      </View>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>{lesson.moduleTitle.toUpperCase()}</Text>
        <Text style={styles.title}>{lesson.title}</Text>
        {step.type === 'choice' ? renderChoice() : step.type === 'text' ? renderText() : renderOpen()}
      </View>
    </View>
  );
}

function Feedback({ correct, explanation }) {
  return (
    <View style={[styles.feedback, correct ? styles.feedbackSuccess : styles.feedbackError]}>
      <Text style={correct ? styles.successText : styles.errorText}>{correct ? 'Верно!' : 'Правильный ответ:'}</Text>
      <Text style={styles.feedbackText}>{explanation}</Text>
    </View>
  );
}

function NextButton({ last, onPress }) {
  return (
    <Pressable style={styles.primaryButton} onPress={onPress}>
      <Text style={styles.primaryButtonText}>{last ? 'Завершить урок' : 'Следующий шаг'} →</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lessonTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8
  },
  backLink: {
    color: '#4f46e5',
    fontWeight: '700'
  },
  stepCount: {
    color: '#667085',
    fontWeight: '700'
  },
  progressTrack: {
    height: 8,
    marginVertical: 14,
    overflow: 'hidden',
    borderRadius: 999,
    backgroundColor: '#e4e7ec'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#14b8a6'
  },
  card: {
    padding: 20,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec'
  },
  eyebrow: {
    color: '#4f46e5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1
  },
  title: {
    marginTop: 6,
    marginBottom: 18,
    color: '#172033',
    fontSize: 24,
    fontWeight: '800'
  },
  question: {
    marginBottom: 16,
    color: '#172033',
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700'
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e4e7ec',
    backgroundColor: '#ffffff'
  },
  optionSelected: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff'
  },
  optionCorrect: {
    borderColor: '#75c99a',
    backgroundColor: '#ecfdf3'
  },
  optionWrong: {
    borderColor: '#fda29b',
    backgroundColor: '#fef3f2'
  },
  optionLetter: {
    width: 28,
    height: 28,
    lineHeight: 28,
    borderRadius: 8,
    backgroundColor: '#f2f4f7',
    color: '#172033',
    textAlign: 'center',
    fontWeight: '800'
  },
  optionText: {
    flex: 1,
    color: '#172033',
    fontSize: 15
  },
  input: {
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e4e7ec',
    backgroundColor: '#ffffff',
    color: '#172033',
    fontSize: 16
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top'
  },
  primaryButton: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#4f46e5'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    textAlign: 'center'
  },
  secondaryButton: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#eef2ff'
  },
  secondaryButtonText: {
    color: '#4338ca',
    fontWeight: '700',
    textAlign: 'center'
  },
  disabled: {
    opacity: 0.45
  },
  feedback: {
    marginVertical: 14,
    padding: 14,
    borderRadius: 14
  },
  feedbackSuccess: {
    backgroundColor: '#ecfdf3'
  },
  feedbackError: {
    backgroundColor: '#fef3f2'
  },
  successText: {
    color: '#15803d',
    fontWeight: '800'
  },
  errorText: {
    color: '#b42318',
    fontWeight: '800'
  },
  feedbackText: {
    marginTop: 4,
    color: '#172033'
  },
  modelAnswer: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#eef2ff'
  },
  modelLabel: {
    color: '#4f46e5',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1
  },
  modelText: {
    marginTop: 6,
    color: '#172033'
  },
  completion: {
    marginTop: 30,
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e4e7ec',
    alignItems: 'center'
  },
  completionIcon: {
    fontSize: 48
  },
  completionTitle: {
    marginTop: 10,
    color: '#172033',
    fontSize: 26,
    fontWeight: '800'
  },
  completionText: {
    marginTop: 6,
    color: '#667085',
    textAlign: 'center'
  },
  scoreCard: {
    alignItems: 'center',
    marginVertical: 20,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#eef2ff'
  },
  scoreValue: {
    color: '#4f46e5',
    fontSize: 32,
    fontWeight: '800'
  },
  scoreLabel: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '700'
  }
});
