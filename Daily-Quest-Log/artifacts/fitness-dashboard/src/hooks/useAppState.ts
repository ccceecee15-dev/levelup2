import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { DailyTask, getTasksForDay } from '../lib/workoutSplit';
import { RunData } from '../lib/fitParser';
import { HevyData } from '../lib/hevyParser';
import { generateAdvice } from '../lib/aiAdvice';

export interface ExerciseBaseline {
  weightKg: number;
  reps: number;
  lastUpdated: string;
}

export interface UserProfile {
  setupComplete: boolean;
  baselines: Record<string, ExerciseBaseline>;
}

export interface DayLog {
  date: string;
  tasks: DailyTask[];
  runData?: RunData;
  hevyData?: HevyData;
  aiAdvice?: string;
  rawHevyText?: string;
}

export interface AppState {
  goals: string[];
  logs: Record<string, DayLog>;
  profile: UserProfile;
}

const STORAGE_KEY = 'fitness-dashboard-state';

const DEFAULT_STATE: AppState = {
  goals: ['Prep for Half Marathon', 'Build Hypertrophy', 'Improve VO2 Max'],
  logs: {},
  profile: {
    setupComplete: false,
    baselines: {},
  },
};

export function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_STATE,
          ...parsed,
          profile: { ...DEFAULT_STATE.profile, ...(parsed.profile ?? {}) },
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_STATE;
  });

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (!state.logs[todayStr]) {
      setState(prev => ({
        ...prev,
        logs: {
          ...prev.logs,
          [todayStr]: {
            date: todayStr,
            tasks: getTasksForDay(new Date()),
          },
        },
      }));
    }
  }, [state.logs, todayStr]);

  useEffect(() => {
    const t = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, 300);
    return () => clearTimeout(t);
  }, [state]);

  const toggleTask = useCallback((taskId: string, completed: boolean) => {
    setState(prev => {
      const log = prev.logs[todayStr];
      if (!log) return prev;
      const newTasks = log.tasks.map(t =>
        t.id === taskId ? { ...t, completed, completedAt: completed ? new Date().toISOString() : undefined } : t
      );
      return { ...prev, logs: { ...prev.logs, [todayStr]: { ...log, tasks: newTasks } } };
    });
  }, [todayStr]);

  const addRunData = useCallback((data: RunData) => {
    setState(prev => {
      const log = prev.logs[todayStr];
      if (!log) return prev;
      const newTasks = log.tasks.map(t =>
        t.type === 'run' ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
      );
      const updatedLog = { ...log, runData: data, tasks: newTasks };
      updatedLog.aiAdvice = generateAdvice(updatedLog);
      return { ...prev, logs: { ...prev.logs, [todayStr]: updatedLog } };
    });
  }, [todayStr]);

  const addHevyData = useCallback((data: HevyData, rawText: string) => {
    setState(prev => {
      const log = prev.logs[todayStr];
      if (!log) return prev;
      const newTasks = log.tasks.map(t =>
        t.type === 'weightlifting' ? { ...t, completed: true, completedAt: new Date().toISOString() } : t
      );
      const updatedLog = { ...log, hevyData: data, rawHevyText: rawText, tasks: newTasks };
      updatedLog.aiAdvice = generateAdvice(updatedLog);
      return { ...prev, logs: { ...prev.logs, [todayStr]: updatedLog } };
    });
  }, [todayStr]);

  const completeSetup = useCallback((baselines: Record<string, ExerciseBaseline>) => {
    setState(prev => ({
      ...prev,
      profile: { setupComplete: true, baselines },
    }));
  }, []);

  const updateBaseline = useCallback((exerciseName: string, val: ExerciseBaseline) => {
    setState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        baselines: { ...prev.profile.baselines, [exerciseName]: val },
      },
    }));
  }, []);

  const todayLog = state.logs[todayStr] || { date: todayStr, tasks: [] };

  return {
    state,
    todayLog,
    toggleTask,
    addRunData,
    addHevyData,
    completeSetup,
    updateBaseline,
  };
}
