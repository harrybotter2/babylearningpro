import { useState, useEffect, useCallback } from 'react';
import { ProgressRow, getProgress, getCompletedDates, getTodaySessionCount, getLastSessionTime } from '../db/client';
import { calcNextDay } from './useProgress';
import { calcStreak, getTodayJST } from '../utils/dateUtils';
import { TOTAL_DAYS } from '../data/curriculum';
import { EXTENDED_TOTAL_DAYS } from '../data/extendedCurriculum';

export const SESSIONS_PER_DAY = 3;
export const SESSION_INTERVAL_MS = 30 * 60 * 1000; // 30分

export interface HomeState {
  currentDay: number;
  streak: number;
  completedDayNumbers: Set<number>;
  todayDone: boolean;
  todaySessionCount: number;
  isComplete: boolean;
  lastSessionTime: string | null;
  loading: boolean;
}

/**
 * DBから取得したデータをホーム画面表示用の状態に変換する純粋関数。
 */
export function buildHomeState(
  progress: ProgressRow[],
  completedDates: string[],
  today: string,
  todaySessionCount: number,
): Omit<HomeState, 'loading' | 'lastSessionTime'> {
  const completed = progress.filter((p) => p.completed_at !== null);
  const lastCompleted = completed.length > 0 ? Math.max(...completed.map((p) => p.day_number)) : 0;
  const todayDone = todaySessionCount >= SESSIONS_PER_DAY;

  const currentDay = todayDone ? Math.max(1, lastCompleted) : calcNextDay(lastCompleted);

  const completedDayNumbers = new Set(completed.map((p) => p.day_number));
  const streak = calcStreak(completedDates, today);
  const isComplete = lastCompleted >= EXTENDED_TOTAL_DAYS;

  return { currentDay, streak, completedDayNumbers, todayDone, todaySessionCount, isComplete };
}

/**
 * DBからホーム画面に必要なデータをロードするカスタムフック。
 */
export function useHomeScreen(): HomeState & { reload: () => Promise<void> } {
  const [state, setState] = useState<HomeState>({
    currentDay: 1,
    streak: 0,
    completedDayNumbers: new Set(),
    todayDone: false,
    todaySessionCount: 0,
    isComplete: false,
    lastSessionTime: null,
    loading: true,
  });

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const [progress, completedDates] = await Promise.all([getProgress(), getCompletedDates()]);
      const today = getTodayJST();
      const completed = progress.filter((p) => p.completed_at !== null);
      const lastCompleted = completed.length > 0 ? Math.max(...completed.map((p) => p.day_number)) : 0;
      const nextDay = calcNextDay(lastCompleted);
      const [todaySessionCount, lastSessionTime] = await Promise.all([
        getTodaySessionCount(today, nextDay),
        getLastSessionTime(today),
      ]);
      const computed = buildHomeState(progress, completedDates, today, todaySessionCount);
      setState({ ...computed, lastSessionTime, loading: false });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
