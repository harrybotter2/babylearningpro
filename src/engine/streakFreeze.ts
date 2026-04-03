/**
 * ストリークフリーズ（Pro版限定）
 *
 * Duolingo の事例: ストリークフリーズ導入で離脱率21%減少。
 * 9M ユーザーが1年以上のストリークを維持。
 *
 * 仕組み:
 * - 月2回まで使用可能（Pro版）
 * - 使用すると、学習しなかった日もストリークが途切れない
 * - 月初にリセット
 * - 残り回数をホーム画面に表示し「使わずに済んだ」達成感を演出
 */

export const MAX_FREEZES_PER_MONTH = 2;

export interface StreakFreezeState {
  readonly usedThisMonth: number;
  readonly lastResetMonth: string; // 'YYYY-MM'
  readonly freezeDates: readonly string[]; // フリーズを使った日付
}

export const DEFAULT_FREEZE_STATE: StreakFreezeState = {
  usedThisMonth: 0,
  lastResetMonth: '',
  freezeDates: [],
};

/**
 * 月初リセットを適用した状態を返す
 */
export function applyMonthlyReset(state: StreakFreezeState, currentMonth: string): StreakFreezeState {
  if (state.lastResetMonth === currentMonth) return state;
  return { usedThisMonth: 0, lastResetMonth: currentMonth, freezeDates: [] };
}

/**
 * フリーズを1回使用する
 */
export function useFreeze(state: StreakFreezeState, date: string, currentMonth: string): StreakFreezeState {
  const reset = applyMonthlyReset(state, currentMonth);
  if (reset.usedThisMonth >= MAX_FREEZES_PER_MONTH) return reset;
  return {
    ...reset,
    usedThisMonth: reset.usedThisMonth + 1,
    freezeDates: [...reset.freezeDates, date],
  };
}

/**
 * 残りフリーズ回数
 */
export function remainingFreezes(state: StreakFreezeState, currentMonth: string): number {
  const reset = applyMonthlyReset(state, currentMonth);
  return MAX_FREEZES_PER_MONTH - reset.usedThisMonth;
}

/**
 * 特定の日がフリーズ適用日か判定
 */
export function isFreezeDate(state: StreakFreezeState, date: string): boolean {
  return state.freezeDates.includes(date);
}

/**
 * 現在の月を 'YYYY-MM' で返す
 */
export function getCurrentMonth(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' }).slice(0, 7);
}
