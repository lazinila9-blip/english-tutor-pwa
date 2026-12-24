import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createProgress, normalizeProgress } from '../../../progress.js';

export type LessonResult = {
  score: number;
  total: number;
  completedAt: string;
};

export type ProgressState = {
  completed: Record<string, LessonResult>;
  activity: Record<string, string[]>;
  dailyGoal: number;
  diagnostic: {
    level: string;
    score: number;
    total: number;
    completedAt: string;
  } | null;
  schedule: number[];
};

type ProgressContextValue = {
  progress: ProgressState;
  saveProgress: (next: ProgressState) => void;
  loaded: boolean;
};

const STORAGE_KEY = 'econlingua-native-progress-v1';
const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => createProgress() as ProgressState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (mounted && value) {
          setProgress(normalizeProgress(JSON.parse(value)) as ProgressState);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) {
          setLoaded(true);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const saveProgress = (next: ProgressState) => {
    setProgress(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  return (
    <ProgressContext.Provider value={{ progress, saveProgress, loaded }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return context;
}
