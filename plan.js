export const weekDays = [
  { id: 1, label: 'Пн' },
  { id: 2, label: 'Вт' },
  { id: 3, label: 'Ср' },
  { id: 4, label: 'Чт' },
  { id: 5, label: 'Пт' },
  { id: 6, label: 'Сб' },
  { id: 7, label: 'Вс' }
];

export const diagnosticLabels = {
  beginner: 'Начальный',
  intermediate: 'Средний',
  advanced: 'Продвинутый'
};

export const learningStages = [
  {
    id: 'foundation',
    title: 'База: грамматика и лексика',
    weeks: '1–4 недели',
    description: 'Основные времена и ключевые экономические термины.',
    toeflGoal: 'Уверенная базовая грамматика и словарь.',
    lessonIds: [
      'grammar-present-simple',
      'grammar-present-continuous',
      'econ-key-terms'
    ]
  },
  {
    id: 'academic',
    title: 'Научное чтение',
    weeks: '5–8 недели',
    description: 'Структура статей, abstract, conclusion и экономические тексты.',
    toeflGoal: 'Понимание адаптированных academic text.',
    lessonIds: [
      'academic-reading-strategy',
      'academic-reading-inflation',
      'econ-supply-demand'
    ]
  },
  {
    id: 'toefl-reading',
    title: 'TOEFL Reading',
    weeks: '9–12 недели',
    description: 'Главная идея, детали и vocabulary in context.',
    toeflGoal: 'Reading 20–22 баллов.',
    lessonIds: ['toefl-reading']
  },
  {
    id: 'toefl-writing',
    title: 'TOEFL Writing',
    weeks: '13–16 недели',
    description: 'Тезис, аргументы и причинно-следственные связки.',
    toeflGoal: 'Эссе из 4–5 абзацев.',
    lessonIds: ['toefl-writing']
  },
  {
    id: 'toefl-100',
    title: 'До TOEFL 100+',
    weeks: '4–12 месяцев',
    description: 'Регулярная практика, официальные материалы и работа над ошибками.',
    toeflGoal: 'TOEFL 100+ баллов.',
    lessonIds: []
  }
];

export function getDiagnosticLevel(score, total) {
  if (!total) {
    return 'beginner';
  }
  const percent = (score / total) * 100;
  if (percent < 50) {
    return 'beginner';
  }
  if (percent < 80) {
    return 'intermediate';
  }
  return 'advanced';
}

export function setDiagnostic(progress, diagnostic) {
  return {
    ...progress,
    diagnostic
  };
}

export function setSchedule(progress, days) {
  const validDays = [...new Set(days)]
    .filter((day) => Number.isInteger(day) && day >= 1 && day <= 7)
    .sort((a, b) => a - b);
  return {
    ...progress,
    schedule: validDays
  };
}

export function getStageProgress(progress, stage) {
  const completed = stage.lessonIds.filter((lessonId) => progress.completed[lessonId]).length;
  const total = stage.lessonIds.length;
  return {
    completed,
    total,
    percent: total ? Math.round((completed / total) * 100) : 0
  };
}
