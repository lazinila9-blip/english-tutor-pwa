import { modules, lessons, getModule, getLesson } from './data.js';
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
} from './progress.js';
import { findDictionaryTerms, annotateKnownTerms } from './dictionary.js';
import {
  diagnosticLabels,
  learningStages,
  weekDays,
  getDiagnosticLevel,
  setDiagnostic,
  setSchedule,
  getStageProgress
} from './plan.js';

const app = document.querySelector('#app');
const STORAGE_KEY = 'econlingua-progress-v1';
let progress = loadProgress();
let session = null;
let installPrompt = null;
let readerState = {
  fileName: '',
  text: '',
  resultHtml: '',
  error: '',
  loading: false
};

function loadProgress() {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return createProgress();
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function normalizeAnswer(value) {
  return value.trim().toLowerCase().replace(/[.!?]+$/g, '').replace(/\s+/g, ' ');
}

function pluralLessons(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) {
    return 'урок';
  }
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return 'урока';
  }
  return 'уроков';
}

function getRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'lesson' && parts[1]) {
    return { name: 'lesson', id: parts[1] };
  }
  if (parts[0] === 'module' && parts[1]) {
    return { name: 'module', id: parts[1] };
  }
  if (parts[0] === 'plan') {
    return { name: 'plan' };
  }
  if (parts[0] === 'reader') {
    return { name: 'reader' };
  }
  if (parts[0] === 'progress') {
    return { name: 'progress' };
  }
  return { name: 'home' };
}

function page(content, active = 'home') {
  return `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#/home" aria-label="EconLingua — на главную">
          <span class="brand-mark">E</span>
          <span>EconLingua</span>
        </a>
        <nav class="topnav" aria-label="Разделы">
          <a class="${active === 'home' ? 'active' : ''}" href="#/home">Сегодня</a>
          <a class="${active === 'plan' ? 'active' : ''}" href="#/plan">План</a>
          <a class="${active === 'reader' ? 'active' : ''}" href="#/reader">Чтение</a>
          <a class="${active === 'progress' ? 'active' : ''}" href="#/progress">Прогресс</a>
        </nav>
        <div class="topbar-actions">
          ${installPrompt ? '<button class="button button-ghost" data-action="install">Установить</button>' : ''}
          <a class="streak-pill" href="#/progress" aria-label="Ваш прогресс">🔥 ${getStreak(progress)}</a>
        </div>
      </header>
      <main class="content">${content}</main>
      <nav class="bottom-nav" aria-label="Основная навигация">
        <a class="${active === 'home' ? 'active' : ''}" href="#/home"><span>🏠</span><small>Сегодня</small></a>
        <a class="${active === 'plan' ? 'active' : ''}" href="#/plan"><span>🗺️</span><small>План</small></a>
        <a class="${active === 'reader' ? 'active' : ''}" href="#/reader"><span>📄</span><small>Чтение</small></a>
        <a class="${active === 'progress' ? 'active' : ''}" href="#/progress"><span>📊</span><small>Прогресс</small></a>
      </nav>
    </div>
  `;
}

function renderModuleCard(module) {
  const completed = module.lessons.filter((lesson) => progress.completed[lesson.id]).length;
  return `
    <article class="module-card">
      <div class="module-icon">${module.icon}</div>
      <div class="module-card-body">
        <h3>${module.title}</h3>
        <p>${module.description}</p>
        <div class="module-card-footer">
          <span>${completed} / ${module.lessons.length} ${pluralLessons(module.lessons.length)}</span>
          <a class="text-link" href="#/module/${module.id}">Открыть →</a>
        </div>
      </div>
    </article>
  `;
}

function renderHome() {
  const todayCount = getTodayCount(progress);
  const goal = progress.dailyGoal;
  const percent = Math.min(100, Math.round((todayCount / goal) * 100));
  const nextLesson = lessons.find((lesson) => !progress.completed[lesson.id]) || lessons[0];
  const remaining = Math.max(0, goal - todayCount);
  const content = `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">ЕЖЕДНЕВНАЯ ПРАКТИКА</p>
        <h1>Учитесь понемногу.<br>Прогрессируйте каждый день.</h1>
        <p class="hero-text">Короткие уроки по грамматике, экономике и TOEFL — на телефоне и ноутбуке.</p>
        <a class="button button-primary" href="#/lesson/${nextLesson.id}">
          ${progress.completed[nextLesson.id] ? 'Повторить урок' : 'Начать урок'} · ${nextLesson.title}
        </a>
      </div>
      <div class="daily-card">
        <span class="daily-label">Сегодня</span>
        <strong>${todayCount} / ${goal}</strong>
        <span>уроков по плану</span>
        <div class="progress-track"><span style="width:${percent}%"></span></div>
        <p>${remaining === 0 ? 'План выполнен. Отличная работа!' : `Осталось ${remaining} ${pluralLessons(remaining)}`}</p>
      </div>
    </section>
    <section class="stats-grid">
      <article class="stat-card"><span class="stat-icon">🔥</span><div><strong>${getStreak(progress)}</strong><span>дней подряд</span></div></article>
      <article class="stat-card"><span class="stat-icon">✅</span><div><strong>${getCompletedCount(progress)}</strong><span>${pluralLessons(getCompletedCount(progress))} завершено</span></div></article>
      <article class="stat-card"><span class="stat-icon">🎯</span><div><strong>${getAverageScore(progress)}%</strong><span>средний результат</span></div></article>
    </section>
    <section class="section-heading">
      <div><p class="eyebrow">ОБУЧЕНИЕ</p><h2>Ваши модули</h2></div>
      <span>${getCompletedCount(progress)} из ${lessons.length}</span>
    </section>
    <section class="module-grid">${modules.map(renderModuleCard).join('')}</section>
  `;
  app.innerHTML = page(content);
}

function renderModule(moduleId) {
  const module = getModule(moduleId);
  if (!module) {
    renderNotFound();
    return;
  }
  const content = `
    <a class="back-link" href="#/home">← На главную</a>
    <section class="module-header">
      <div class="module-icon module-icon-large">${module.icon}</div>
      <div><p class="eyebrow">МОДУЛЬ</p><h1>${module.title}</h1><p>${module.description}</p></div>
    </section>
    <div class="lesson-list">
      ${module.lessons.map((lesson) => {
        const result = progress.completed[lesson.id];
        const score = result?.total ? Math.round((result.score / result.total) * 100) : null;
        return `
          <a class="lesson-row" href="#/lesson/${lesson.id}">
            <span class="lesson-status ${result ? 'done' : ''}">${result ? '✓' : '→'}</span>
            <span class="lesson-info">
              <strong>${lesson.title}</strong>
              <small>${lesson.description} · ${lesson.duration} мин${score !== null ? ` · ${score}%` : ''}</small>
            </span>
            <span class="lesson-arrow">→</span>
          </a>
        `;
      }).join('')}
    </div>
  `;
  app.innerHTML = page(content);
}

function createSession(lesson) {
  return {
    lessonId: lesson.id,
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

function renderArticle(article) {
  return `
    <details class="article-card" ${session.stepIndex === 0 ? 'open' : ''}>
      <summary><span>${article.title}</span><small>Текст и словарь</small></summary>
      <div class="article-body">
        ${article.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('')}
        <dl class="glossary">
          ${article.glossary.map((item) => `<div><dt>${item.term}</dt><dd>${item.definition}</dd></div>`).join('')}
        </dl>
      </div>
    </details>
  `;
}

function feedback(correct, explanation) {
  return `
    <div class="feedback ${correct ? 'success' : 'error'}">
      <strong>${correct ? 'Верно!' : 'Правильный ответ:'}</strong>
      <p>${explanation}</p>
    </div>
  `;
}

function nextButton(lesson) {
  const last = session.stepIndex === lesson.steps.length - 1;
  return `<button class="button button-primary" data-action="next-step">${last ? 'Завершить урок' : 'Следующий шаг'} →</button>`;
}

function renderChoiceStep(step) {
  return `
    <p class="question">${step.question}</p>
    <div class="options">
      ${step.options.map((option, index) => {
        let className = 'option';
        if (session.checked && index === step.answer) {
          className += ' correct';
        } else if (session.checked && index === session.selected) {
          className += ' wrong';
        } else if (!session.checked && index === session.selected) {
          className += ' selected';
        }
        return `
          <button class="${className}" data-action="select-option" data-index="${index}" ${session.checked ? 'disabled' : ''}>
            <span class="option-letter">${String.fromCharCode(65 + index)}</span>
            <span>${option}</span>
          </button>
        `;
      }).join('')}
    </div>
    ${session.checked
      ? `${feedback(session.isCorrect, step.explanation)}${nextButton(getLesson(session.lessonId))}`
      : `<button class="button button-primary" data-action="check-answer" ${session.selected === null ? 'disabled' : ''}>Проверить</button>`}
  `;
}

function renderTextStep(step) {
  return `
    <p class="question">${step.question}</p>
    <input
      class="text-input"
      id="text-answer"
      value="${escapeHtml(session.text)}"
      placeholder="${step.placeholder || 'Type your answer…'}"
      autocomplete="off"
      autocapitalize="none"
      spellcheck="false"
      ${session.checked ? 'disabled' : ''}
    >
    ${session.checked
      ? `${feedback(session.isCorrect, step.explanation)}${nextButton(getLesson(session.lessonId))}`
      : `<button class="button button-primary" data-action="check-answer" ${!session.text.trim() ? 'disabled' : ''}>Проверить</button>`}
  `;
}

function renderOpenStep(step) {
  return `
    <p class="question">${step.question}</p>
    <textarea
      class="text-input text-area"
      id="open-answer"
      rows="5"
      placeholder="${step.placeholder || 'Write your answer…'}"
      ${session.openRevealed ? 'readonly' : ''}
    >${escapeHtml(session.text)}</textarea>
    ${session.openRevealed
      ? `<div class="model-answer"><span>ОБРАЗЕЦ ОТВЕТА</span><p>${step.modelAnswer}</p></div>${feedback(true, step.explanation)}${nextButton(getLesson(session.lessonId))}`
      : `<button class="button button-secondary" data-action="reveal-answer" ${!session.text.trim() ? 'disabled' : ''}>Показать образец ответа</button>`}
  `;
}

function renderLessonPlayer(lesson) {
  const step = lesson.steps[session.stepIndex];
  const percent = Math.round((session.stepIndex / lesson.steps.length) * 100);
  let stepContent = '';
  if (step.type === 'choice') {
    stepContent = renderChoiceStep(step);
  } else if (step.type === 'text') {
    stepContent = renderTextStep(step);
  } else {
    stepContent = renderOpenStep(step);
  }
  const content = `
    <div class="lesson-shell">
      <div class="lesson-top">
        <a class="back-link" href="#/module/${lesson.moduleId}">← К модулю</a>
        <span>${session.stepIndex + 1} / ${lesson.steps.length}</span>
      </div>
      <div class="progress-track lesson-progress"><span style="width:${percent}%"></span></div>
      ${lesson.article ? renderArticle(lesson.article) : ''}
      <section class="lesson-card">
        <p class="eyebrow">${lesson.moduleTitle.toUpperCase()}</p>
        <h1>${lesson.title}</h1>
        ${stepContent}
      </section>
    </div>
  `;
  app.innerHTML = page(content);
}

function renderCompletion(lesson) {
  const percent = session.gradedTotal ? Math.round((session.score / session.gradedTotal) * 100) : 100;
  const currentIndex = lessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = lessons[(currentIndex + 1) % lessons.length];
  const content = `
    <section class="completion-card">
      <div class="completion-icon">🎉</div>
      <p class="eyebrow">УРОК ЗАВЕРШЁН</p>
      <h1>${lesson.title}</h1>
      <p>Хорошая работа! Прогресс сохранён на этом устройстве.</p>
      <div class="completion-score"><strong>${percent}%</strong><span>результат</span></div>
      <div class="completion-actions">
        <a class="button button-primary" href="#/home">На главную</a>
        <a class="button button-secondary" href="#/lesson/${nextLesson.id}">Следующий урок</a>
      </div>
    </section>
  `;
  app.innerHTML = page(content);
}

function renderLessonRoute(lessonId) {
  const lesson = getLesson(lessonId);
  if (!lesson) {
    renderNotFound();
    return;
  }
  if (!session || session.lessonId !== lessonId) {
    session = createSession(lesson);
  }
  if (session.finished) {
    renderCompletion(lesson);
  } else {
    renderLessonPlayer(lesson);
  }
}

function renderProgress() {
  const completedLessons = lessons.filter((lesson) => progress.completed[lesson.id]);
  const content = `
    <section class="page-heading">
      <p class="eyebrow">ВАША СТАТИСТИКА</p>
      <h1>Прогресс</h1>
      <p>Все результаты сохраняются только на вашем устройстве.</p>
    </section>
    <section class="stats-grid">
      <article class="stat-card"><span class="stat-icon">🔥</span><div><strong>${getStreak(progress)}</strong><span>дней подряд</span></div></article>
      <article class="stat-card"><span class="stat-icon">✅</span><div><strong>${getCompletedCount(progress)}</strong><span>${pluralLessons(getCompletedCount(progress))} завершено</span></div></article>
      <article class="stat-card"><span class="stat-icon">🎯</span><div><strong>${getAverageScore(progress)}%</strong><span>средний результат</span></div></article>
    </section>
    <section class="settings-card">
      <div><h2>Ежедневная цель</h2><p>Сколько уроков вы хотите проходить каждый день?</p></div>
      <select id="daily-goal" aria-label="Ежедневная цель">
        ${[1, 2, 3, 5, 7].map((goal) => `<option value="${goal}" ${progress.dailyGoal === goal ? 'selected' : ''}>${goal} ${pluralLessons(goal)}</option>`).join('')}
      </select>
    </section>
    <section class="section-heading"><div><p class="eyebrow">ДОСТИЖЕНИЯ</p><h2>Завершённые уроки</h2></div></section>
    ${completedLessons.length
      ? `<div class="lesson-list">${completedLessons.map((lesson) => {
          const result = progress.completed[lesson.id];
          const score = result.total ? Math.round((result.score / result.total) * 100) : 100;
          return `
            <a class="lesson-row" href="#/lesson/${lesson.id}">
              <span class="lesson-status done">✓</span>
              <span class="lesson-info"><strong>${lesson.title}</strong><small>${lesson.moduleTitle} · ${score}%</small></span>
              <span class="lesson-arrow">→</span>
            </a>
          `;
        }).join('')}</div>`
      : '<div class="empty-state"><span>🌱</span><h3>Пока пусто</h3><p>Завершите первый урок, и он появится здесь.</p><a class="button button-primary" href="#/home">Выбрать урок</a></div>'}
    <button class="button button-danger" data-action="reset-progress">Сбросить прогресс</button>
  `;
  app.innerHTML = page(content, 'progress');
}

function renderPlan() {
  const diagnostic = progress.diagnostic;
  const levelLabel = diagnostic ? diagnosticLabels[diagnostic.level] || diagnostic.level : 'не определён';
  const content = `
    <section class="page-heading">
      <p class="eyebrow">ЛИЧНЫЙ ПЛАН</p>
      <h1>План обучения</h1>
      <p>Диагностика уровня, дни практики и маршрут до TOEFL 100+.</p>
    </section>
    <section class="plan-card">
      <h2>Ваш уровень</h2>
      <p>${diagnostic ? `Уровень: <strong>${levelLabel}</strong> · результат ${diagnostic.score} из ${diagnostic.total}` : 'Пройдите короткую диагностику, чтобы определить уровень.'}</p>
      <a class="button button-primary" href="#/lesson/diagnostic-level">${diagnostic ? 'Пройти заново' : 'Пройти диагностику'}</a>
    </section>
    <section class="plan-card">
      <h2>Дни недели</h2>
      <p>Выберите дни, когда вы хотите заниматься.</p>
      <div class="day-grid">
        ${weekDays.map((day) => `<label class="day-option"><input type="checkbox" data-schedule-day="${day.id}" ${progress.schedule.includes(day.id) ? 'checked' : ''}><span>${day.label}</span></label>`).join('')}
      </div>
    </section>
    <section class="section-heading"><div><p class="eyebrow">МАРШРУТ</p><h2>План по модулям</h2></div></section>
    <div class="stage-list">
      ${learningStages.map((stage) => {
        const stageProgress = getStageProgress(progress, stage);
        return `
          <article class="stage-card">
            <div class="stage-header"><h3>${stage.title}</h3><span>${stage.weeks}</span></div>
            <p>${stage.description}</p>
            <p class="stage-goal">Цель: ${stage.toeflGoal}</p>
            ${stageProgress.total ? `<div class="progress-track"><span style="width:${stageProgress.percent}%"></span></div><small>${stageProgress.completed} / ${stageProgress.total} уроков</small>` : ''}
          </article>
        `;
      }).join('')}
    </div>
  `;
  app.innerHTML = page(content, 'plan');
}

function renderReader() {
  const hasText = Boolean(readerState.text.trim());
  const content = `
    <section class="page-heading">
      <p class="eyebrow">ЧТЕНИЕ И ПЕРЕВОД</p>
      <h1>Загрузите статью</h1>
      <p>Поддерживаются TXT и MD. Офлайн-словарь не отправляет файл на сервер.</p>
    </section>
    <section class="reader-card">
      <label class="file-picker" for="article-file">
        <span class="file-picker-icon">📄</span>
        <strong>${readerState.fileName ? escapeHtml(readerState.fileName) : 'Выберите файл'}</strong>
        <small>TXT или MD</small>
      </label>
      <input id="article-file" type="file" accept=".txt,.md,text/plain,text/markdown" hidden>
      ${readerState.error ? `<div class="feedback error"><strong>Ошибка</strong><p>${escapeHtml(readerState.error)}</p></div>` : ''}
      ${hasText ? `
        <div class="reader-preview">
          <span>ТЕКСТ СТАТЬИ</span>
          <p>${escapeHtml(readerState.text.slice(0, 1200))}${readerState.text.length > 1200 ? '…' : ''}</p>
        </div>
        <div class="reader-actions">
          <button class="button button-secondary" data-action="find-terms" ${readerState.loading ? 'disabled' : ''}>Найти термины</button>
          <button class="button button-primary" data-action="ai-translate" ${readerState.loading ? 'disabled' : ''}>${readerState.loading ? 'Переводим…' : 'Перевести через AI'}</button>
        </div>
      ` : ''}
      ${readerState.resultHtml ? `<div class="reader-result">${readerState.resultHtml}</div>` : ''}
    </section>
  `;
  app.innerHTML = page(content, 'reader');
}

function showDictionaryTranslation() {
  const terms = findDictionaryTerms(readerState.text);
  const annotated = annotateKnownTerms(readerState.text);
  const list = terms.length
    ? `<dl class="translation-list">${terms.map((item) => `<div><dt>${escapeHtml(item.term)}</dt><dd>${escapeHtml(item.translation)}</dd></div>`).join('')}</dl>`
    : '<p>Известные термины не найдены. Попробуйте AI-перевод.</p>';
  readerState.error = '';
  readerState.resultHtml = `
    <h3>Офлайн-словарь</h3>
    <p>Найдено терминов: ${terms.length}</p>
    <div class="translated-text">${escapeHtml(annotated).replace(/\n/g, '<br>')}</div>
    ${list}
  `;
  renderReader();
}

async function translateArticleWithAI() {
  readerState.loading = true;
  readerState.error = '';
  readerState.resultHtml = '';
  renderReader();
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: readerState.text })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'AI-перевод недоступен. Запустите сервер с настроенным API.');
    }
    readerState.resultHtml = `
      <h3>AI-перевод</h3>
      <div class="translated-text">${escapeHtml(data.translation).replace(/\n/g, '<br>')}</div>
    `;
  } catch (error) {
    readerState.error = error.message || 'Не удалось выполнить перевод.';
  } finally {
    readerState.loading = false;
    renderReader();
  }
}

function renderNotFound() {
  app.innerHTML = page(`
    <div class="empty-state">
      <span>🔎</span><h1>Страница не найдена</h1>
      <p>Вернитесь на главную и выберите урок.</p>
      <a class="button button-primary" href="#/home">На главную</a>
    </div>
  `);
}

function checkAnswer() {
  const lesson = getLesson(session.lessonId);
  const step = lesson.steps[session.stepIndex];
  if (step.type === 'choice') {
    session.isCorrect = session.selected === step.answer;
  } else if (step.type === 'text') {
    session.isCorrect = step.answers.some((answer) => normalizeAnswer(answer) === normalizeAnswer(session.text));
  }
  if (step.type !== 'open') {
    session.gradedTotal += 1;
    if (session.isCorrect) {
      session.score += 1;
    }
  }
  session.checked = true;
  render();
}

function nextStep() {
  const lesson = getLesson(session.lessonId);
  if (session.stepIndex < lesson.steps.length - 1) {
    session.stepIndex += 1;
    session.selected = null;
    session.text = '';
    session.checked = false;
    session.isCorrect = false;
    session.openRevealed = false;
    render();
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
  progress = nextProgress;
  saveProgress();
  session.finished = true;
  render();
}

function render() {
  const route = getRoute();
  if (route.name === 'lesson') {
    renderLessonRoute(route.id);
  } else if (route.name === 'module') {
    renderModule(route.id);
  } else if (route.name === 'plan') {
    renderPlan();
  } else if (route.name === 'reader') {
    renderReader();
  } else if (route.name === 'progress') {
    renderProgress();
  } else {
    renderHome();
  }
}

app.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) {
    return;
  }
  const action = target.dataset.action;
  if (action === 'select-option') {
    session.selected = Number(target.dataset.index);
    render();
  } else if (action === 'check-answer') {
    checkAnswer();
  } else if (action === 'next-step') {
    nextStep();
  } else if (action === 'reveal-answer') {
    session.openRevealed = true;
    render();
  } else if (action === 'find-terms') {
    showDictionaryTranslation();
  } else if (action === 'ai-translate') {
    await translateArticleWithAI();
  } else if (action === 'reset-progress') {
    if (window.confirm('Сбросить весь прогресс на этом устройстве?')) {
      progress = createProgress();
      saveProgress();
      render();
    }
  } else if (action === 'install' && installPrompt) {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    render();
  }
});

app.addEventListener('input', (event) => {
  if (!session) {
    return;
  }
  if (event.target.id === 'text-answer' || event.target.id === 'open-answer') {
    session.text = event.target.value;
  }
});

app.addEventListener('change', async (event) => {
  if (event.target.matches('[data-schedule-day]')) {
    const day = Number(event.target.dataset.scheduleDay);
    const days = event.target.checked
      ? [...progress.schedule, day]
      : progress.schedule.filter((item) => item !== day);
    progress = setSchedule(progress, days);
    saveProgress();
    render();
    return;
  }
  if (event.target.id === 'daily-goal') {
    progress = setDailyGoal(progress, Number(event.target.value));
    saveProgress();
    render();
    return;
  }
  if (event.target.id === 'article-file') {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      readerState = {
        fileName: file.name,
        text,
        resultHtml: '',
        error: '',
        loading: false
      };
    } catch {
      readerState.error = 'Не удалось прочитать файл.';
    }
    renderReader();
  }
});

window.addEventListener('hashchange', () => {
  session = null;
  render();
  window.scrollTo(0, 0);
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  render();
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js');
  });
}

render();
