/**
 * スビタイジング強化モード（Pro版）
 *
 * スビタイジング = 数えずに瞬時に数量を把握する能力。
 * 1-4個は人間が生得的に瞬時把握できる範囲。
 * 5-8個はトレーニングで拡張可能。
 *
 * Pro版ではこの能力を集中的に鍛えるモードを提供:
 * - Level 1: 1-4個、表示時間 500ms
 * - Level 2: 1-6個、表示時間 400ms
 * - Level 3: 1-8個、表示時間 300ms（上級）
 *
 * 1セッション = 8枚のカード（短時間集中）
 */

import type { DotShape } from '../hooks/useLesson';

export type SubitizingLevel = 1 | 2 | 3;

export interface SubitizingCard {
  readonly count: number;
  readonly displayTimeMs: number;
  readonly dotColor: string;
  readonly dotShape: DotShape;
}

const LEVEL_CONFIG: Record<SubitizingLevel, { maxCount: number; displayTimeMs: number }> = {
  1: { maxCount: 4, displayTimeMs: 500 },
  2: { maxCount: 6, displayTimeMs: 400 },
  3: { maxCount: 8, displayTimeMs: 300 },
};

const SUBITIZING_COLORS = ['#E53935', '#1565C0', '#2E7D32', '#FF8F00', '#7B1FA2'];
const SUBITIZING_SHAPES: DotShape[] = ['circle', 'star', 'square', 'triangle'];

/**
 * Day番号からスビタイジングレベルを決定。
 * Day 1-80: Level 1 (1-4個)
 * Day 81-140: Level 2 (1-6個)
 * Day 141+: Level 3 (1-8個)
 */
export function getSubitizingLevel(dayNumber: number): SubitizingLevel {
  if (dayNumber >= 141) return 3;
  if (dayNumber >= 81) return 2;
  return 1;
}

/**
 * スビタイジングセッション用のカード列を生成する。
 * 1セッション8枚。色と形を毎回変えて抽象化を促進。
 */
export function buildSubitizingCards(dayNumber: number): SubitizingCard[] {
  const level = getSubitizingLevel(dayNumber);
  const config = LEVEL_CONFIG[level];
  const cards: SubitizingCard[] = [];

  for (let i = 0; i < 8; i++) {
    const count = Math.floor(Math.random() * config.maxCount) + 1;
    cards.push({
      count,
      displayTimeMs: config.displayTimeMs,
      dotColor: SUBITIZING_COLORS[i % SUBITIZING_COLORS.length],
      dotShape: SUBITIZING_SHAPES[i % SUBITIZING_SHAPES.length],
    });
  }

  return cards;
}

/**
 * スビタイジングの表示時間をレベルから取得
 */
export function getSubitizingDisplayTime(level: SubitizingLevel): number {
  return LEVEL_CONFIG[level].displayTimeMs;
}
