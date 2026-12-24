export const modules = [
  {
    id: 'grammar',
    title: 'Грамматика',
    description: 'Базовые времена и конструкции для уверенной речи и письма.',
    icon: '🔤',
    lessons: [
      {
        id: 'grammar-present-simple',
        title: 'Present Simple',
        description: 'Регулярные действия и факты.',
        duration: 5,
        steps: [
          {
            type: 'choice',
            question: 'She ___ economics at university.',
            options: ['study', 'studies', 'is study', 'studied'],
            answer: 1,
            explanation: 'С третьим лицом единственного числа в Present Simple глагол получает -s: she studies.'
          },
          {
            type: 'choice',
            question: 'They ___ academic articles every week.',
            options: ['read', 'reads', 'is reading', 'are read'],
            answer: 0,
            explanation: 'С they используется базовая форма глагола: they read.'
          },
          {
            type: 'text',
            question: 'Впишите правильную форму: He ___ (analyze) economic data.',
            answers: ['analyzes'],
            placeholder: 'Type the verb…',
            explanation: 'He — третье лицо единственного числа, поэтому analyzes.'
          }
        ]
      },
      {
        id: 'grammar-present-continuous',
        title: 'Present Continuous',
        description: 'Действия прямо сейчас.',
        duration: 5,
        steps: [
          {
            type: 'choice',
            question: 'Look! They ___ the data now.',
            options: ['analyze', 'analyzes', 'are analyzing', 'is analyzing'],
            answer: 2,
            explanation: 'С they используется are + глагол с -ing: they are analyzing.'
          },
          {
            type: 'choice',
            question: 'I ___ reading this article at the moment.',
            options: ['am', 'is', 'are', 'be'],
            answer: 0,
            explanation: 'С I используется am: I am reading.'
          },
          {
            type: 'text',
            question: 'Впишите правильную форму: She ___ (work) on her essay now.',
            answers: ['is working'],
            placeholder: 'Type the verb…',
            explanation: 'She — третье лицо единственного числа, поэтому is working.'
          }
        ]
      }
    ]
  },
  {
    id: 'economics',
    title: 'Экономическая лексика',
    description: 'Ключевые термины для экономиста и научной статьи.',
    icon: '📈',
    lessons: [
      {
        id: 'econ-key-terms',
        title: 'Ключевые термины',
        description: 'Inflation, GDP и другие важные слова.',
        duration: 7,
        steps: [
          {
            type: 'choice',
            question: 'Inflation — это…',
            options: [
              'устойчивый рост общего уровня цен',
              'снижение ВВП',
              'налог на импорт',
              'полная занятость'
            ],
            answer: 0,
            explanation: 'Inflation — устойчивый рост общего уровня цен.'
          },
          {
            type: 'choice',
            question: 'GDP — это…',
            options: [
              'валовой внутренний продукт',
              'государственный долг',
              'валовой экспорт',
              'доход домохозяйств'
            ],
            answer: 0,
            explanation: 'GDP — Gross Domestic Product, валовой внутренний продукт.'
          },
          {
            type: 'text',
            question: 'Как называется устойчивый рост цен? Впишите одно слово на английском.',
            answers: ['inflation'],
            placeholder: 'Type one word…',
            explanation: 'Правильный ответ: inflation.'
          }
        ]
      },
      {
        id: 'econ-supply-demand',
        title: 'Спрос и предложение',
        description: 'Demand, supply и scarcity.',
        duration: 7,
        steps: [
          {
            type: 'choice',
            question: 'Если спрос растёт, а предложение не меняется, цена обычно…',
            options: ['растёт', 'снижается', 'не меняется', 'становится нулевой'],
            answer: 0,
            explanation: 'При росте спроса при неизменном предложении цена обычно растёт.'
          },
          {
            type: 'choice',
            question: 'Scarcity means…',
            options: [
              'ограниченность ресурсов',
              'избыток товаров',
              'стабильные цены',
              'снижение спроса'
            ],
            answer: 0,
            explanation: 'Scarcity — ограниченность ресурсов при неограниченных потребностях.'
          },
          {
            type: 'text',
            question: 'Как называется количество товара, которое покупатели готовы купить? Впишите demand или supply.',
            answers: ['demand'],
            placeholder: 'Type one word…',
            explanation: 'Demand — спрос, supply — предложение.'
          }
        ]
      }
    ]
  },
  {
    id: 'reading',
    title: 'Научное чтение',
    description: 'Учимся понимать структуру и смысл академических текстов.',
    icon: '📚',
    lessons: [
      {
        id: 'academic-reading-strategy',
        title: 'Как читать научные статьи',
        description: 'Abstract, conclusion и список литературы.',
        duration: 8,
        steps: [
          {
            type: 'choice',
            question: 'Что обычно находится в конце научной статьи?',
            options: [
              'Список литературы',
              'Только личные заметки',
              'Рекламные материалы',
              'Неизменённая вводная часть'
            ],
            answer: 0,
            explanation: 'В конце научной статьи обычно находятся references — список использованных источников.'
          },
          {
            type: 'choice',
            question: 'Зачем нужен abstract?',
            options: [
              'Кратко резюмирует исследование',
              'Доказывает гипотезу без данных',
              'Переводит все термины',
              'Создаёт графики'
            ],
            answer: 0,
            explanation: 'Abstract — краткое резюме цели, методов и основных результатов исследования.'
          },
          {
            type: 'text',
            question: 'Как называется краткое резюме статьи в начале? Одно слово на английском.',
            answers: ['abstract'],
            placeholder: 'Type one word…',
            explanation: 'Правильный ответ: abstract.'
          }
        ]
      },
      {
        id: 'academic-reading-inflation',
        title: 'Чтение: инфляция',
        description: 'Короткий academic text с вопросами.',
        duration: 10,
        article: {
          title: 'Why Inflation Matters',
          paragraphs: [
            'Inflation is a sustained increase in the general price level. When prices rise, the purchasing power of money decreases.',
            'Central banks often use interest rates to control inflation, because higher rates can reduce spending and investment.'
          ],
          glossary: [
            { term: 'purchasing power', definition: 'покупательная способность денег' },
            { term: 'interest rates', definition: 'процентные ставки' },
            { term: 'investment', definition: 'инвестиции' }
          ]
        },
        steps: [
          {
            type: 'choice',
            question: 'What happens to the purchasing power of money when inflation rises?',
            options: ['It decreases.', 'It increases.', 'It stays the same.', 'It becomes zero.'],
            answer: 0,
            explanation: 'В тексте сказано: when prices rise, the purchasing power of money decreases.'
          },
          {
            type: 'choice',
            question: 'Why do central banks often use interest rates?',
            options: [
              'To control inflation.',
              'To increase prices.',
              'To eliminate investment.',
              'To increase spending always.'
            ],
            answer: 0,
            explanation: 'Central banks often use interest rates to control inflation.'
          },
          {
            type: 'text',
            question: 'What can higher interest rates reduce? Впишите одно слово из текста.',
            answers: ['spending', 'investment', 'spending and investment'],
            placeholder: 'Type from the text…',
            explanation: 'В тексте говорится, что higher rates can reduce spending and investment.'
          }
        ]
      }
    ]
  },
  {
    id: 'toefl',
    title: 'TOEFL',
    description: 'Чтение, главная идея и написание эссе.',
    icon: '🎯',
    lessons: [
      {
        id: 'toefl-reading',
        title: 'TOEFL Reading: главная идея',
        description: 'Определяем смысл абзаца.',
        duration: 10,
        article: {
          title: 'Productivity and Free Time',
          paragraphs: [
            'Many economists argue that technological progress does not always reduce working hours. When productivity grows, firms may increase output rather than reduce labor time. As a result, workers can produce more without having more free time.'
          ],
          glossary: [
            { term: 'productivity', definition: 'производительность' },
            { term: 'output', definition: 'объём производства' },
            { term: 'labor time', definition: 'временные затраты труда' }
          ]
        },
        steps: [
          {
            type: 'choice',
            question: 'What is the main idea of the paragraph?',
            options: [
              'Technological progress always reduces working hours.',
              'Firms may increase output instead of reducing working hours.',
              'Workers never benefit from productivity growth.',
              'Free time always increases with output.'
            ],
            answer: 1,
            explanation: 'Автор говорит, что firms may increase output rather than reduce labor time.'
          },
          {
            type: 'choice',
            question: 'What does rather mean in the second sentence?',
            options: ['instead of', 'because of', 'at the same time', 'before'],
            answer: 0,
            explanation: 'В этом контексте rather means instead of.'
          },
          {
            type: 'text',
            question: 'What do firms often increase when productivity grows? Одно слово на английском.',
            answers: ['output'],
            placeholder: 'Type one word…',
            explanation: 'Правильный ответ: output.'
          }
        ]
      },
      {
        id: 'toefl-writing',
        title: 'TOEFL Writing: эссе',
        description: 'Тезис, причины и причинно-следственные связки.',
        duration: 12,
        steps: [
          {
            type: 'choice',
            question: 'Какое тезисное предложение самое точное?',
            options: [
              'Economic growth is important.',
              'Economic growth can improve living standards, but it may also increase inequality.',
              'Many people like money.',
              'Growth is growth.'
            ],
            answer: 1,
            explanation: 'В нём есть ясный тезис и важное ограничение.'
          },
          {
            type: 'open',
            question: 'Напишите 3–4 предложения: почему экономический рост может увеличить неравенство? Используйте because и as a result.',
            placeholder: 'Write your answer…',
            modelAnswer: 'Economic growth can improve living standards because it creates jobs and raises incomes. However, it can also increase inequality because the benefits are not distributed equally. As a result, some groups may earn much more than others while others fall behind.',
            explanation: 'Обратите внимание на причинно-следственные связки because и as a result.'
          },
          {
            type: 'choice',
            question: 'Какое заключение логично следует из вашего эссе?',
            options: [
              'Поэтому распределение выгод важно учитывать.',
              'Поэтому экономический рост всегда плох.',
              'Поэтому неравенство невозможно.',
              'Поэтому деньги не важны.'
            ],
            answer: 0,
            explanation: 'Логичное заключение учитывает как преимущества роста, так и проблему неравенства.'
          }
        ]
      }
    ]
  }
];

const diagnosticLesson = {
  id: 'diagnostic-level',
  title: 'Диагностика уровня',
  description: 'Пять вопросов для личного плана обучения.',
  duration: 5,
  moduleId: 'plan',
  moduleTitle: 'План обучения',
  steps: [
    {
      type: 'choice',
      question: 'She ___ economics at university.',
      options: ['study', 'studies', 'is study', 'studied'],
      answer: 1,
      explanation: 'С she используется studies.'
    },
    {
      type: 'choice',
      question: 'They ___ the data now.',
      options: ['analyze', 'are analyzing', 'is analyzing', 'are analyze'],
      answer: 1,
      explanation: 'С they используется are analyzing.'
    },
    {
      type: 'choice',
      question: 'Inflation — это…',
      options: ['устойчивый рост цен', 'снижение ВВП', 'налог на импорт', 'безработица'],
      answer: 0,
      explanation: 'Inflation — устойчивый рост общего уровня цен.'
    },
    {
      type: 'choice',
      question: 'Зачем нужен abstract?',
      options: [
        'Кратко резюмирует исследование',
        'Доказывает гипотезу без данных',
        'Переводит все термины',
        'Создаёт графики'
      ],
      answer: 0,
      explanation: 'Abstract — краткое резюме исследования.'
    },
    {
      type: 'choice',
      question: 'Какое тезисное предложение самое точное?',
      options: [
        'Economic growth is important.',
        'Economic growth can improve living standards, but it may also increase inequality.',
        'Many people like money.',
        'Growth is growth.'
      ],
      answer: 1,
      explanation: 'В нём есть ясный тезис и важное ограничение.'
    }
  ]
};

export const lessons = [
  ...modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      moduleId: module.id,
      moduleTitle: module.title
    }))
  ),
  diagnosticLesson
];

export function getModule(moduleId) {
  return modules.find((module) => module.id === moduleId);
}

export function getLesson(lessonId) {
  return lessons.find((lesson) => lesson.id === lessonId);
}
