/**
 * XPポイントシステム（Pro版限定）
 *
 * Duolingo の事例: XPリーダーボードで+40%エンゲージメント。
 * バッジで完了率+30%。
 *
 * 仕組み:
 * - セッション完了 → XP獲得
 * - 連続日数でXPボーナス（ストリーク倍率）
 * - 週間記録を表示して「先週の自分を超える」モチベーション
 * - ランク称号で親のモチベーション維持
 */

export interface XPEvent {
  readonly type: 'session' | 'day_complete' | 'milestone' | 'streak_bonus' | 'subitizing' | 'crossmodal';
  readonly xp: number;
  readonly label: string;
}

const XP_TABLE: Record<string, number> = {
  session: 10,           // 1セッション完了
  day_complete: 30,      // 1日3セッション完了
  milestone: 100,        // マイルストーン達成
  streak_bonus_7: 50,    // 7日連続
  streak_bonus_14: 100,  // 14日連続
  streak_bonus_30: 200,  // 30日連続
  subitizing: 15,        // スビタイジングセッション完了
  crossmodal: 15,        // クロスモーダルセッション完了
};

/**
 * セッション完了時のXPを計算
 */
export function calcSessionXP(streak: number, isLastSessionOfDay: boolean, isMilestone: boolean): XPEvent[] {
  const events: XPEvent[] = [];

  events.push({ type: 'session', xp: XP_TABLE.session, label: 'セッション完了' });

  if (isLastSessionOfDay) {
    events.push({ type: 'day_complete', xp: XP_TABLE.day_complete, label: '今日の目標達成' });
  }

  if (isMilestone) {
    events.push({ type: 'milestone', xp: XP_TABLE.milestone, label: 'マイルストーン達成' });
  }

  // ストリークボーナス
  if (streak === 7) {
    events.push({ type: 'streak_bonus', xp: XP_TABLE.streak_bonus_7, label: '7日連続ボーナス' });
  } else if (streak === 14) {
    events.push({ type: 'streak_bonus', xp: XP_TABLE.streak_bonus_14, label: '14日連続ボーナス' });
  } else if (streak === 30) {
    events.push({ type: 'streak_bonus', xp: XP_TABLE.streak_bonus_30, label: '30日連続ボーナス' });
  }

  return events;
}

/**
 * XPイベント列の合計XPを計算
 */
export function totalXP(events: XPEvent[]): number {
  return events.reduce((sum, e) => sum + e.xp, 0);
}

/**
 * 累計XPからランク称号を返す
 */
export type Rank = 'beginner' | 'explorer' | 'learner' | 'achiever' | 'master' | 'legend';

export interface RankInfo {
  readonly rank: Rank;
  readonly label: string;
  readonly emoji: string;
  readonly minXP: number;
  readonly color: string;
}

const RANKS: readonly RankInfo[] = [
  { rank: 'beginner', label: 'はじめのいっぽ', emoji: '🌱', minXP: 0, color: '#66BB6A' },
  { rank: 'explorer', label: 'たんけんか', emoji: '🌿', minXP: 200, color: '#4CAF50' },
  { rank: 'learner', label: 'がくしゅうか', emoji: '⭐', minXP: 800, color: '#FFC107' },
  { rank: 'achiever', label: 'たつじん', emoji: '🏆', minXP: 2000, color: '#FF9800' },
  { rank: 'master', label: 'マスター', emoji: '💎', minXP: 5000, color: '#7B1FA2' },
  { rank: 'legend', label: 'レジェンド', emoji: '👑', minXP: 10000, color: '#C88B2E' },
];

export function getRank(totalXP: number): RankInfo {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (totalXP >= rank.minXP) current = rank;
  }
  return current;
}

export function getNextRank(totalXP: number): RankInfo | null {
  for (const rank of RANKS) {
    if (totalXP < rank.minXP) return rank;
  }
  return null;
}

/**
 * 次のランクまでの進捗率 (0-100)
 */
export function rankProgress(totalXP: number): number {
  if (totalXP < 0) return 0;
  const current = getRank(totalXP);
  const next = getNextRank(totalXP);
  if (!next) return 100;
  const range = next.minXP - current.minXP;
  if (range <= 0) return 0;
  const progress = totalXP - current.minXP;
  return Math.max(0, Math.min(100, Math.round((progress / range) * 100)));
}
