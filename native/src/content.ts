import { modules, lessons, getModule, getLesson } from '../../data.js';

export type LessonStep = {
  type: 'choice' | 'text' | 'open';
  question: string;
  options?: string[];
  answer?: number;
  answers?: string[];
  placeholder?: string;
  modelAnswer?: string;
  explanation: string;
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  duration: number;
  moduleId?: string;
  moduleTitle?: string;
  article?: {
    title: string;
    paragraphs: string[];
    glossary: { term: string; definition: string }[];
  };
  steps: LessonStep[];
};

export type EnrichedLesson = Lesson & {
  moduleId: string;
  moduleTitle: string;
};

export type Module = {
  id: string;
  title: string;
  description: string;
  icon: string;
  lessons: Lesson[];
};

export const contentModules = modules as Module[];
export const contentLessons = lessons as EnrichedLesson[];

export function findModule(id: string) {
  return getModule(id) as Module | undefined;
}

export function findLesson(id: string) {
  return getLesson(id) as EnrichedLesson | undefined;
}
