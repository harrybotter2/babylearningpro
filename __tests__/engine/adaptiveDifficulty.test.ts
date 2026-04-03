import {
  calcAdaptiveDifficulty,
  calcDifficultyLevel,
  buildAdaptiveNumberPool,
  generateAdaptiveComparisonPair,
} from '../../src/engine/adaptiveDifficulty';

describe('calcDifficultyLevel', () => {
  // totalScore = dayScore + completionScore + streakScore + paceScore
  // dayScore: Day1-50→0, 51-100→1, 101-140→2, 141+→3
  // completionScore: <0.5→0, 0.5-0.8→1, >=0.8→2
  // streakScore: <7→0, 7-13→1, >=14→2
  // paceScore: dayNumber/totalLearningDays>=0.9→1, else→0
  // very_easy:<1, easy:1-2, medium:3-4, hard:5-6, very_hard:>=7

  it('全スコア0 → very_easy', () => {
    // dayScore=0, completionScore=0, streakScore=0, paceScore=0 (0.5 < 0.9)
    expect(calcDifficultyLevel({
      dayNumber: 1, completionRate: 0.2, streakLength: 0, totalLearningDays: 2,
    })).toBe('very_easy');
  });

  it('Day 1, pace高 → easy (score=1)', () => {
    // dayScore=0, completionScore=0, streakScore=0, paceScore=1
    expect(calcDifficultyLevel({
      dayNumber: 1, completionRate: 0.2, streakLength: 0, totalLearningDays: 1,
    })).toBe('easy');
  });

  it('Day 60, 中程度の完遂率, ストリーク5日 → medium (score=3)', () => {
    // dayScore=1, completionScore=1, streakScore=0, paceScore=1
    expect(calcDifficultyLevel({
      dayNumber: 60, completionRate: 0.6, streakLength: 5, totalLearningDays: 60,
    })).toBe('medium');
  });

  it('Day 60, 高い完遂率, ストリーク10日 → hard (score=5)', () => {
    // dayScore=1, completionScore=2, streakScore=1, paceScore=1
    expect(calcDifficultyLevel({
      dayNumber: 60, completionRate: 0.8, streakLength: 10, totalLearningDays: 60,
    })).toBe('hard');
  });

  it('Day 120, 高い完遂率, ストリーク14日 → very_hard (score=7)', () => {
    // dayScore=2, completionScore=2, streakScore=2, paceScore=1
    expect(calcDifficultyLevel({
      dayNumber: 120, completionRate: 0.85, streakLength: 14, totalLearningDays: 120,
    })).toBe('very_hard');
  });

  it('Day 178, 最高完遂率, ストリーク30日 → very_hard (score=8)', () => {
    // dayScore=3, completionScore=2, streakScore=2, paceScore=1
    expect(calcDifficultyLevel({
      dayNumber: 178, completionRate: 0.95, streakLength: 30, totalLearningDays: 178,
    })).toBe('very_hard');
  });
});

describe('calcAdaptiveDifficulty', () => {
  it('DifficultyConfig を返す', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 50, completionRate: 0.8, streakLength: 7, totalLearningDays: 50,
    });
    expect(config).toHaveProperty('level');
    expect(config).toHaveProperty('weberRatio');
    expect(config).toHaveProperty('numberPoolMin');
    expect(config).toHaveProperty('numberPoolMax');
    expect(config).toHaveProperty('comparisonRatio');
  });

  it('weberRatio は 0-1 の範囲', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 100, completionRate: 0.9, streakLength: 14, totalLearningDays: 100,
    });
    expect(config.weberRatio).toBeGreaterThan(0);
    expect(config.weberRatio).toBeLessThanOrEqual(1);
  });
});

describe('buildAdaptiveNumberPool', () => {
  it('指定した数以上のプールを生成する', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 50, completionRate: 0.8, streakLength: 7, totalLearningDays: 50,
    });
    const pool = buildAdaptiveNumberPool(config, 10);
    expect(pool.length).toBeGreaterThanOrEqual(10);
  });

  it('全て numberPoolMin 以上 numberPoolMax 以下', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 50, completionRate: 0.5, streakLength: 3, totalLearningDays: 50,
    });
    const pool = buildAdaptiveNumberPool(config, 10);
    pool.forEach((n) => {
      expect(n).toBeGreaterThanOrEqual(config.numberPoolMin);
      expect(n).toBeLessThanOrEqual(config.numberPoolMax);
    });
  });

  it('重複がない', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 50, completionRate: 0.5, streakLength: 3, totalLearningDays: 50,
    });
    const pool = buildAdaptiveNumberPool(config, 10);
    expect(new Set(pool).size).toBe(pool.length);
  });
});

describe('generateAdaptiveComparisonPair', () => {
  it('left と right が正の整数', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 100, completionRate: 0.8, streakLength: 7, totalLearningDays: 100,
    });
    const pair = generateAdaptiveComparisonPair(config);
    expect(pair.left).toBeGreaterThan(0);
    expect(pair.right).toBeGreaterThan(0);
    expect(Number.isInteger(pair.left)).toBe(true);
    expect(Number.isInteger(pair.right)).toBe(true);
  });

  it('left と right が異なる', () => {
    const config = calcAdaptiveDifficulty({
      dayNumber: 50, completionRate: 0.5, streakLength: 3, totalLearningDays: 50,
    });
    // 確率的にほぼ常に異なるが、100回やって1回でも異なればOK
    let hasDifferent = false;
    for (let i = 0; i < 100; i++) {
      const pair = generateAdaptiveComparisonPair(config);
      if (pair.left !== pair.right) { hasDifferent = true; break; }
    }
    expect(hasDifferent).toBe(true);
  });
});
