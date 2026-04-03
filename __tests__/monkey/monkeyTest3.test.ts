/**
 * モンキーテスト第3弾 — 25000シナリオ相当
 * ランダム入力・境界値・組み合わせ爆発を徹底検証
 */

import { buildLessonCards, LessonCard } from '../../src/hooks/useLesson';
import { buildHomeState, SESSIONS_PER_DAY } from '../../src/hooks/useHomeScreen';
import { calcNextDay } from '../../src/hooks/useProgress';
import { generateDotLayout } from '../../src/utils/dotLayout';
import { calcAgeMonths, ageToLabel, ageMonthsToCourseId } from '../../src/utils/babyAge';
import { calcStreak } from '../../src/utils/dateUtils';
import { isValidTimeString, parseTimeString } from '../../src/utils/notifications';
import { getPhase, getCurriculumDay, TOTAL_DAYS } from '../../src/data/curriculum';
import { getExtendedPhase, getExtendedCurriculumDay, isExtendedDay, EXTENDED_TOTAL_DAYS } from '../../src/data/extendedCurriculum';
import { FLASH_CARD_DECKS } from '../../src/data/flashCardDecks';
import { SEASONAL_DECKS } from '../../src/data/seasonalContent';
import { SCIENCE_CARDS, getScienceCardForDay, getDailyMessage } from '../../src/data/scienceCards';
import { getExtendedScienceCardForDay, getExtendedDailyMessage } from '../../src/data/extendedCurriculum';
import { buildSubitizingCards, getSubitizingLevel, getSubitizingDisplayTime } from '../../src/engine/subitizing';
import { buildCrossModalSequence, shouldIncludeCrossModal, pickCrossModalNumber, buildHapticPattern, buildAudioPattern } from '../../src/engine/crossModal';
import { calcSessionXP, totalXP, getRank, getNextRank, rankProgress } from '../../src/engine/xpSystem';
import { calcDifficultyLevel, calcAdaptiveDifficulty, buildAdaptiveNumberPool, generateAdaptiveComparisonPair } from '../../src/engine/adaptiveDifficulty';
import { applyMonthlyReset, useFreeze, remainingFreezes, isFreezeDate, DEFAULT_FREEZE_STATE, MAX_FREEZES_PER_MONTH, getCurrentMonth } from '../../src/engine/streakFreeze';
import { pickAttentionPattern, pickBackgroundColor, getAttentionDuration, shouldPlayReward, pickDotAnimation, BACKGROUND_COLORS, ATTENTION_EMOJIS } from '../../src/engine/attention';
import { isSessionComplete, buildSessionSummary } from '../../src/hooks/useLessonSession';
import { buildSettingsState, DEFAULT_SETTINGS } from '../../src/hooks/useSettings';

// ランダム値生成ヘルパー
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min: number, max: number) => Math.random() * (max - min) + min;
const randString = (len: number) => Array.from({ length: len }, () => String.fromCharCode(randInt(32, 126))).join('');
const randChoice = <T>(arr: T[]) => arr[randInt(0, arr.length - 1)];

// ==========================================================
// A. buildLessonCards ランダム入力10000回
// ==========================================================
describe('buildLessonCards ランダム入力 10000回', () => {
  const courseIds = ['0-6M', '6-18M', '18-36M'] as const;

  it('ランダムな dayNumber (1-238) × ランダムコースで全てクラッシュしない', () => {
    for (let i = 0; i < 10000; i++) {
      const day = randInt(1, 238);
      const courseId = randChoice([...courseIds]);
      const cards = buildLessonCards({ courseId, dayNumber: day });
      expect(cards.length).toBeGreaterThan(0);
      cards.forEach(card => {
        expect(card.count).toBeGreaterThanOrEqual(1);
        expect(card.flashSpeedMs).toBeGreaterThan(0);
        if (card.type === 'equation') {
          expect(card.operandA).toBeGreaterThanOrEqual(1);
          expect(card.operandB).toBeGreaterThanOrEqual(1);
          expect(card.result).toBeGreaterThanOrEqual(1);
        }
      });
    }
  });

  it('10000回の等式カードで演算結果が正しい', () => {
    let checked = 0;
    for (let i = 0; i < 5000; i++) {
      const day = randInt(51, 238);
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      cards.filter(c => c.type === 'equation').forEach(card => {
        switch (card.operator) {
          case '+': expect(card.result).toBe(card.operandA! + card.operandB!); break;
          case '-': expect(card.result).toBe(card.operandA! - card.operandB!); break;
          case '×': expect(card.result).toBe(card.operandA! * card.operandB!); break;
          case '÷': expect(card.result).toBe(card.operandA! / card.operandB!); break;
        }
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(10000);
  });
});

// ==========================================================
// B. generateDotLayout ランダム入力5000回
// ==========================================================
describe('generateDotLayout ランダム入力 5000回', () => {
  it('ランダムな count/width/height でクラッシュしない', () => {
    for (let i = 0; i < 5000; i++) {
      const count = randInt(0, 200);
      const width = randInt(0, 500);
      const height = randInt(0, 800);
      expect(() => generateDotLayout(count, width, height)).not.toThrow();
      const dots = generateDotLayout(count, width, height);
      dots.forEach(d => {
        expect(d.radius).toBeGreaterThan(0);
        expect(isNaN(d.x)).toBe(false);
        expect(isNaN(d.y)).toBe(false);
      });
    }
  });
});

// ==========================================================
// C. calcAgeMonths ランダム文字列1000回
// ==========================================================
describe('calcAgeMonths ランダム入力 1000回', () => {
  it('ランダム文字列でクラッシュしない', () => {
    for (let i = 0; i < 1000; i++) {
      const input = randString(randInt(0, 20));
      expect(() => calcAgeMonths(input)).not.toThrow();
      const result = calcAgeMonths(input);
      expect(isNaN(result)).toBe(false);
    }
  });

  it('ランダムな YYYY-MM 形式', () => {
    for (let i = 0; i < 1000; i++) {
      const year = randInt(1900, 2100);
      const month = randInt(1, 12);
      const input = `${year}-${String(month).padStart(2, '0')}`;
      const result = calcAgeMonths(input);
      expect(isNaN(result)).toBe(false);
      expect(result).toBeGreaterThanOrEqual(0);
    }
  });
});

// ==========================================================
// D. calcStreak ランダム日付配列1000回
// ==========================================================
describe('calcStreak ランダム入力 1000回', () => {
  it('ランダムな日付配列でクラッシュしない', () => {
    for (let i = 0; i < 1000; i++) {
      const len = randInt(0, 50);
      const dates = Array.from({ length: len }, () => {
        const d = new Date(2026, randInt(0, 11), randInt(1, 28));
        return d.toISOString().slice(0, 10);
      });
      const today = '2026-03-30';
      expect(() => calcStreak(dates, today)).not.toThrow();
      const result = calcStreak(dates, today);
      expect(result).toBeGreaterThanOrEqual(0);
    }
  });
});

// ==========================================================
// E. buildHomeState ランダム入力2000回
// ==========================================================
describe('buildHomeState ランダム入力 2000回', () => {
  it('ランダムな progress/sessionCount でクラッシュしない', () => {
    for (let i = 0; i < 2000; i++) {
      const numCompleted = randInt(0, 238);
      const progress = Array.from({ length: numCompleted }, (_, j) => ({
        day_number: j + 1,
        completed_at: Math.random() > 0.1 ? '2026-01-01T00:00:00Z' : null,
        session_count: randInt(0, 10),
      }));
      const sessionCount = randInt(0, 10);
      expect(() => buildHomeState(progress, [], '2026-03-30', sessionCount)).not.toThrow();
      const state = buildHomeState(progress, [], '2026-03-30', sessionCount);
      expect(state.currentDay).toBeGreaterThanOrEqual(1);
      expect(state.currentDay).toBeLessThanOrEqual(238);
    }
  });
});

// ==========================================================
// F. 全エンジン関数にランダム入力
// ==========================================================
describe('全エンジン ランダム入力', () => {
  it('adaptiveDifficulty 1000回', () => {
    for (let i = 0; i < 1000; i++) {
      const profile = {
        dayNumber: randInt(-10, 300),
        completionRate: randFloat(-1, 2),
        streakLength: randInt(-10, 500),
        totalLearningDays: randInt(-10, 500),
      };
      expect(() => calcDifficultyLevel(profile)).not.toThrow();
      const config = calcAdaptiveDifficulty(profile);
      expect(config.weberRatio).toBeGreaterThan(0);

      const pool = buildAdaptiveNumberPool(config, randInt(1, 20));
      pool.forEach(n => expect(n).toBeGreaterThanOrEqual(1));

      const pair = generateAdaptiveComparisonPair(config);
      expect(pair.left).toBeGreaterThan(0);
      expect(pair.right).toBeGreaterThan(0);
    }
  });

  it('attention 1000回', () => {
    for (let i = 0; i < 1000; i++) {
      const ci = randInt(-100, 1000);
      const dn = randInt(-100, 1000);
      expect(() => pickAttentionPattern(ci, dn)).not.toThrow();
      expect(() => pickBackgroundColor(ci)).not.toThrow();
      expect(() => pickDotAnimation(ci)).not.toThrow();
      expect(typeof shouldPlayReward(ci)).toBe('boolean');
    }
  });

  it('subitizing 1000回', () => {
    for (let i = 0; i < 1000; i++) {
      const day = randInt(-10, 300);
      expect(() => buildSubitizingCards(day)).not.toThrow();
      const cards = buildSubitizingCards(day);
      expect(cards).toHaveLength(8);
      cards.forEach(c => expect(c.count).toBeGreaterThanOrEqual(1));
    }
  });

  it('crossModal 1000回', () => {
    for (let i = 0; i < 1000; i++) {
      const count = randInt(0, 50);
      expect(() => buildCrossModalSequence(count)).not.toThrow();
      const seq = buildCrossModalSequence(count);
      expect(seq).toHaveLength(3);
    }
  });

  it('xpSystem 1000回', () => {
    for (let i = 0; i < 1000; i++) {
      const streak = randInt(-100, 1000);
      const xp = randInt(-1000, 100000);
      expect(() => calcSessionXP(streak, Math.random() > 0.5, Math.random() > 0.5)).not.toThrow();
      expect(() => getRank(xp)).not.toThrow();
      expect(() => getNextRank(xp)).not.toThrow();
      const progress = rankProgress(xp);
      expect(progress).toBeGreaterThanOrEqual(0);
      expect(progress).toBeLessThanOrEqual(100);
    }
  });

  it('streakFreeze 1000回', () => {
    let state = DEFAULT_FREEZE_STATE;
    for (let i = 0; i < 1000; i++) {
      const month = `${randInt(2020, 2030)}-${String(randInt(1, 12)).padStart(2, '0')}`;
      const date = `${month}-${String(randInt(1, 28)).padStart(2, '0')}`;
      state = applyMonthlyReset(state, month);
      state = useFreeze(state, date, month);
      expect(remainingFreezes(state, month)).toBeGreaterThanOrEqual(0);
      expect(remainingFreezes(state, month)).toBeLessThanOrEqual(2);
    }
  });
});

// ==========================================================
// G. isValidTimeString 全パターン (24*60=1440 + 異常値1000)
// ==========================================================
describe('isValidTimeString 完全網羅', () => {
  it('全有効時刻 1440パターン', () => {
    let valid = 0;
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m++) {
        const t = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        expect(isValidTimeString(t)).toBe(true);
        valid++;
      }
    }
    expect(valid).toBe(1440);
  });

  it('ランダム無効文字列 1000パターン', () => {
    for (let i = 0; i < 1000; i++) {
      const s = randString(randInt(0, 10));
      // ランダム文字列が偶然 HH:MM 形式になる可能性は極めて低いがチェック
      if (/^([01]\d|2[0-3]):([0-5]\d)$/.test(s)) continue;
      expect(isValidTimeString(s)).toBe(false);
    }
  });
});

// ==========================================================
// H. isSessionComplete 全組み合わせ
// ==========================================================
describe('isSessionComplete 全組み合わせ', () => {
  it('totalCards 0-20 × currentIndex 0-20', () => {
    for (let total = 0; total <= 20; total++) {
      for (let current = 0; current <= 20; current++) {
        expect(() => isSessionComplete(total, current)).not.toThrow();
        const result = isSessionComplete(total, current);
        expect(result).toBe(current >= total);
      }
    }
  });
});

// ==========================================================
// I. buildSettingsState 異常入力
// ==========================================================
describe('buildSettingsState 異常入力', () => {
  it('null', () => {
    expect(buildSettingsState(null)).toEqual(DEFAULT_SETTINGS);
  });

  it.each([
    { course_id: '', flash_speed: NaN, sound_enabled: -1, notification_time: null, baby_birth_date: null, onboarding_completed: 0 },
    { course_id: "'; DROP TABLE", flash_speed: Infinity, sound_enabled: 999, notification_time: 'invalid', baby_birth_date: '9999-99', onboarding_completed: -1 },
  ])('異常な SettingsRow %j でクラッシュしない', (row) => {
    expect(() => buildSettingsState(row as any)).not.toThrow();
  });
});

// ==========================================================
// J. calcNextDay 全値 (-100 to 500)
// ==========================================================
describe('calcNextDay 全値 -100 to 500', () => {
  it('全て 1-238 の範囲に収まる', () => {
    for (let d = -100; d <= 500; d++) {
      const next = calcNextDay(d);
      expect(next).toBeGreaterThanOrEqual(1);
      expect(next).toBeLessThanOrEqual(238);
    }
  });
});

// ==========================================================
// K. getPhase + getExtendedPhase 全値
// ==========================================================
describe('フェーズ判定 全値 0-300', () => {
  it('全値でクラッシュしない', () => {
    for (let d = 0; d <= 300; d++) {
      if (d >= 1 && d <= 178) {
        expect(() => getPhase(d)).not.toThrow();
      } else {
        expect(() => getPhase(d)).toThrow();
      }
      // 拡張フェーズは throw しない
      expect(() => getExtendedPhase(d)).not.toThrow();
      expect(() => isExtendedDay(d)).not.toThrow();
      expect(() => getExtendedCurriculumDay(d)).not.toThrow();
    }
  });
});

// ==========================================================
// L. サイエンスカード全Day
// ==========================================================
describe('サイエンスカード + デイリーメッセージ 全238日', () => {
  it('全日でメッセージが空でない', () => {
    for (let day = 1; day <= 238; day++) {
      if (day <= 178) {
        const phase = getPhase(day);
        const msg = getDailyMessage(day, phase);
        expect(msg.length).toBeGreaterThan(0);
      } else {
        const phase = getExtendedPhase(day);
        if (phase) {
          const msg = getExtendedDailyMessage(day, phase);
          expect(msg.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

// ==========================================================
// M. FLASH_CARD_DECKS 全カード文字列検証
// ==========================================================
describe('フラッシュカード全カード文字列', () => {
  it('front/back に制御文字が含まれない', () => {
    FLASH_CARD_DECKS.forEach(deck => {
      deck.cards.forEach(card => {
        // 制御文字 (0x00-0x1F, 0x7F) が含まれないこと
        expect(card.front).not.toMatch(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/);
        expect(card.back).not.toMatch(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/);
      });
    });
  });

  it('季節デッキのカードも同様', () => {
    SEASONAL_DECKS.forEach(deck => {
      deck.cards.forEach(card => {
        expect(card.front.length).toBeGreaterThan(0);
        expect(card.back.length).toBeGreaterThan(0);
        if (card.reading) expect(card.reading.length).toBeGreaterThan(0);
      });
    });
  });
});

// ==========================================================
// N. 238日 × 3コース フルシミュレーション（Day進行の一貫性）
// ==========================================================
describe('238日フルシミュレーション（Day進行一貫性）', () => {
  it('Day 1 → 238 まで途切れなく進む', () => {
    for (let lastCompleted = 0; lastCompleted < 238; lastCompleted++) {
      const next = calcNextDay(lastCompleted);
      expect(next).toBe(lastCompleted + 1);
    }
    expect(calcNextDay(238)).toBe(238); // 上限
  });

  it('各Day完了後の buildHomeState.currentDay が正しく進む', () => {
    for (let completed = 1; completed <= 238; completed++) {
      const progress = Array.from({ length: completed }, (_, i) => ({
        day_number: i + 1, completed_at: '2026-01-01T00:00:00Z', session_count: 3,
      }));
      // 翌日
      const state = buildHomeState(progress, [], '2026-12-31', 0);
      if (completed >= 238) {
        expect(state.isComplete).toBe(true);
      } else {
        expect(state.currentDay).toBe(completed + 1);
        expect(state.isComplete).toBe(false);
      }
    }
  });
});
