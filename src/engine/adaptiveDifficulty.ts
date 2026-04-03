/**
 * 適応的難易度調整エンジン（Pro版）
 *
 * Weber 比率を子どもの学習状況に基づいて個別最適化する。
 * 指標:
 *   - セッション完遂率（3回/日達成した日の割合）
 *   - 継続性（ストリーク長）
 *   - 進捗速度（開始日からの実日数 vs 完了Day数）
 *
 * 難易度は Weber 比率で制御:
 *   - 簡単: 1:2 (50% 差) — 10 vs 20
 *   - 中程度: 2:3 (33%) — 12 vs 18
 *   - やや難: 3:4 (25%) — 15 vs 20
 *   - 難しい: 5:6 (17%) — 25 vs 30
 *   - 最難: 7:8 (12.5%) — 28 vs 32
 *
 * 無料版は固定スケジュール（Day依存）。
 * Pro版はこのエンジンが Weber 比率を動的に決定する。
 */

export type DifficultyLevel = 'very_easy' | 'easy' | 'medium' | 'hard' | 'very_hard';

export interface AdaptiveProfile {
  readonly completionRate: number;  // 0-1: セッション完遂率
  readonly streakLength: number;    // 連続学習日数
  readonly dayNumber: number;       // 現在のDay
  readonly totalLearningDays: number; // 実際に学習した日数
}

export interface DifficultyConfig {
  readonly level: DifficultyLevel;
  readonly weberRatio: number;         // 0-1: 小さいほど難しい（0.5=1:2, 0.83=5:6）
  readonly numberPoolMin: number;
  readonly numberPoolMax: number;
  readonly comparisonRatio: number;    // 大小比較用の比率
}

const DIFFICULTY_TABLE: Record<DifficultyLevel, DifficultyConfig> = {
  very_easy: {
    level: 'very_easy',
    weberRatio: 0.5,          // 1:2
    numberPoolMin: 2,
    numberPoolMax: 100,
    comparisonRatio: 0.5,
  },
  easy: {
    level: 'easy',
    weberRatio: 0.67,         // 2:3
    numberPoolMin: 2,
    numberPoolMax: 100,
    comparisonRatio: 0.67,
  },
  medium: {
    level: 'medium',
    weberRatio: 0.75,         // 3:4
    numberPoolMin: 1,
    numberPoolMax: 100,
    comparisonRatio: 0.75,
  },
  hard: {
    level: 'hard',
    weberRatio: 0.83,         // 5:6
    numberPoolMin: 1,
    numberPoolMax: 100,
    comparisonRatio: 0.83,
  },
  very_hard: {
    level: 'very_hard',
    weberRatio: 0.875,        // 7:8
    numberPoolMin: 1,
    numberPoolMax: 100,
    comparisonRatio: 0.875,
  },
};

/**
 * 子どもの学習プロフィールから適応的難易度を決定する。
 * 3つの指標のスコアを合算して5段階に分類。
 */
export function calcAdaptiveDifficulty(profile: AdaptiveProfile): DifficultyConfig {
  const level = calcDifficultyLevel(profile);
  return DIFFICULTY_TABLE[level];
}

export function calcDifficultyLevel(profile: AdaptiveProfile): DifficultyLevel {
  // Day ベースの基本難易度（最低ライン）
  const dayScore = calcDayScore(profile.dayNumber);

  // 完遂率スコア: 高いほど難易度を上げられる
  const completionScore = profile.completionRate >= 0.8 ? 2
    : profile.completionRate >= 0.5 ? 1
    : 0;

  // 継続性スコア: ストリークが長いほど集中力がある
  const streakScore = profile.streakLength >= 14 ? 2
    : profile.streakLength >= 7 ? 1
    : 0;

  // 進捗速度スコア: 実日数に対して Day が進んでいれば効率が良い
  const paceRatio = profile.totalLearningDays > 0
    ? profile.dayNumber / profile.totalLearningDays
    : 1;
  const paceScore = paceRatio >= 0.9 ? 1 : 0; // ほぼ毎日学習 = +1

  const totalScore = dayScore + completionScore + streakScore + paceScore;

  if (totalScore >= 7) return 'very_hard';
  if (totalScore >= 5) return 'hard';
  if (totalScore >= 3) return 'medium';
  if (totalScore >= 1) return 'easy';
  return 'very_easy';
}

function calcDayScore(dayNumber: number): number {
  if (dayNumber >= 141) return 3;
  if (dayNumber >= 101) return 2;
  if (dayNumber >= 51) return 1;
  return 0;
}

/**
 * 適応的難易度に基づいて数プールを生成する。
 * Weber 比率に基づき、比率の近い数のペアを含むプールを返す。
 */
export function buildAdaptiveNumberPool(config: DifficultyConfig, count: number): number[] {
  const { numberPoolMin, numberPoolMax, weberRatio } = config;
  const pool: number[] = [];

  for (let i = 0; i < count * 3; i++) {
    const base = Math.floor(Math.random() * (numberPoolMax - numberPoolMin)) + numberPoolMin;
    pool.push(base);
    // Weber比率に基づくペアを追加
    const pair = Math.round(base * weberRatio);
    if (pair >= numberPoolMin && pair <= numberPoolMax && pair !== base) {
      pool.push(pair);
    }
  }

  return [...new Set(pool)];
}

/**
 * 大小比較カード用: 適応的な比率で2数を生成。
 */
export function generateAdaptiveComparisonPair(config: DifficultyConfig): { left: number; right: number } {
  const base = Math.floor(Math.random() * 30) + 10; // 10-39
  const other = Math.max(2, Math.round(base * config.comparisonRatio));

  if (Math.random() < 0.5) {
    return { left: base, right: other };
  }
  return { left: other, right: base };
}
