/**
 * クロスモーダル転移エンジン（Pro版）
 *
 * 同じ数量を異なる感覚モダリティで体験させることで、
 * 数の概念を特定の感覚に依存しない抽象的なものにする。
 *
 * モダリティ:
 *   1. 視覚（ドット） — 既存
 *   2. 聴覚（ビープ音/カウント） — 音を N 回鳴らす
 *   3. 触覚（バイブレーション） — N 回振動
 *
 * Jordan & Brannon (2006): 乳児は異なるモダリティ間で
 * 数量の対応を認識できる。複数モダリティでの経験が
 * 数の抽象概念の形成を促進する。
 *
 * セッション内での使い方:
 *   ドットカード表示 → 同じ数を音で → 同じ数を振動で
 *   （3段階で同じ量を3つの感覚で体験）
 */

export type Modality = 'visual' | 'auditory' | 'haptic';

export interface CrossModalStep {
  readonly modality: Modality;
  readonly count: number;
  readonly durationMs: number;  // このステップの総表示/再生時間
  readonly intervalMs: number;  // ビート間のインターバル（聴覚・触覚用）
}

/**
 * クロスモーダルシーケンスを生成する。
 * 1つの数に対して 視覚→聴覚→触覚 の3ステップ。
 */
export function buildCrossModalSequence(count: number): CrossModalStep[] {
  const intervalMs = Math.max(500, 700 - count * 30); // 振動を感じられるよう十分な間隔

  return [
    {
      modality: 'visual',
      count,
      durationMs: 1500,
      intervalMs: 0,
    },
    {
      modality: 'auditory',
      count,
      durationMs: count * intervalMs + 500,
      intervalMs,
    },
    {
      modality: 'haptic',
      count,
      durationMs: count * intervalMs + 500,
      intervalMs,
    },
  ];
}

/**
 * クロスモーダルカードを含むレッスンかどうか判定。
 * Pro版では Phase 2（Day 51）以降、1セッションに2回挿入。
 */
export function shouldIncludeCrossModal(dayNumber: number): boolean {
  return dayNumber >= 51;
}

/**
 * クロスモーダル用の数を選択。
 * スビタイジング範囲（1-8）から選ぶのが最も効果的。
 */
export function pickCrossModalNumber(dayNumber: number): number {
  const maxCount = dayNumber >= 141 ? 8 : dayNumber >= 81 ? 6 : 4;
  return Math.floor(Math.random() * maxCount) + 1;
}

/**
 * 触覚パターン生成: N回の振動のタイミング配列を返す。
 * expo-haptics の impactAsync を intervalMs 間隔で count 回呼ぶ。
 */
export function buildHapticPattern(count: number, intervalMs: number): number[] {
  return Array.from({ length: count }, (_, i) => i * intervalMs);
}

/**
 * 聴覚パターン生成: N回の音のタイミング配列を返す。
 */
export function buildAudioPattern(count: number, intervalMs: number): number[] {
  return Array.from({ length: count }, (_, i) => i * intervalMs);
}
