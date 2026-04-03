/**
 * モンキーテスト — 実際にコードを実行してクラッシュを検出する。
 * 全ての純粋関数にランダム・異常な入力を与えて壊れないことを確認。
 */

// === dotLayout ===
import { generateDotLayout } from '../../src/utils/dotLayout';

describe('dotLayout モンキーテスト', () => {
  it.each([0, 1, 2, 3, 5, 10, 20, 50, 100, 200])
    ('count=%i でクラッシュしない (300x500)', (count) => {
      expect(() => generateDotLayout(count, 300, 500)).not.toThrow();
    });

  it.each([0, 1, 5, 10, 30, 50, 80, 100])
    ('count=%i を小キャンバス(120x160)でクラッシュしない', (count) => {
      expect(() => generateDotLayout(count, 120, 160)).not.toThrow();
    });

  it('count=0 は空配列', () => {
    expect(generateDotLayout(0, 300, 300)).toEqual([]);
  });

  it('負の count は空配列', () => {
    expect(generateDotLayout(-5, 300, 300)).toEqual([]);
  });

  it('canvas=0 は空配列', () => {
    expect(generateDotLayout(10, 0, 0)).toEqual([]);
  });

  it('canvas=1x1 でもクラッシュしない', () => {
    expect(() => generateDotLayout(5, 1, 1)).not.toThrow();
  });

  it('100個のドットが全て正の radius を持つ', () => {
    const dots = generateDotLayout(100, 300, 500);
    dots.forEach(d => {
      expect(d.radius).toBeGreaterThan(0);
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeGreaterThanOrEqual(0);
    });
  });
});

// === babyAge ===
import { calcAgeMonths, ageToLabel, ageMonthsToCourseId } from '../../src/utils/babyAge';

describe('babyAge モンキーテスト', () => {
  it.each(['', 'abc', '---', '2025', '2025-', '-01', '99-99', '0-0', 'null'])
    ('calcAgeMonths("%s") でクラッシュしない', (input) => {
      expect(() => calcAgeMonths(input)).not.toThrow();
      const result = calcAgeMonths(input);
      expect(typeof result).toBe('number');
      expect(isNaN(result)).toBe(false);
    });

  it.each([0, -1, -100, NaN, Infinity, 999])
    ('ageToLabel(%s) でクラッシュしない', (months) => {
      expect(() => ageToLabel(months)).not.toThrow();
    });

  it.each([0, -1, NaN, 6, 18, 36, 100])
    ('ageMonthsToCourseId(%s) でクラッシュしない', (months) => {
      expect(() => ageMonthsToCourseId(months)).not.toThrow();
      const result = ageMonthsToCourseId(months);
      expect(['0-6M', '6-18M', '18-36M']).toContain(result);
    });
});

// === dateUtils ===
import { getTodayJST, isSameDay, calcStreak } from '../../src/utils/dateUtils';

describe('dateUtils モンキーテスト', () => {
  it('getTodayJST はYYYY-MM-DD形式', () => {
    const today = getTodayJST();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('calcStreak に空配列', () => {
    expect(calcStreak([], '2026-03-28')).toBe(0);
  });

  it('calcStreak に重複日付', () => {
    expect(() => calcStreak(['2026-03-28', '2026-03-28', '2026-03-28'], '2026-03-28')).not.toThrow();
  });

  it('calcStreak に不正な日付', () => {
    expect(() => calcStreak(['invalid', '', '2026-13-45'], '2026-03-28')).not.toThrow();
  });
});

// === curriculum ===
import { getPhase, getCurriculumDay, TOTAL_DAYS } from '../../src/data/curriculum';

describe('curriculum モンキーテスト', () => {
  it.each(Array.from({ length: 178 }, (_, i) => i + 1))
    ('Day %i でクラッシュしない', (day) => {
      expect(() => getPhase(day)).not.toThrow();
      expect(() => getCurriculumDay(day)).not.toThrow();
    });

  it('Day 0 で RangeError', () => {
    expect(() => getPhase(0)).toThrow(RangeError);
  });

  it('Day 179 で RangeError', () => {
    expect(() => getPhase(179)).toThrow(RangeError);
  });

  it('Day -1 で RangeError', () => {
    expect(() => getPhase(-1)).toThrow(RangeError);
  });
});

// === extendedCurriculum ===
import { getExtendedPhase, getExtendedCurriculumDay, isExtendedDay, EXTENDED_TOTAL_DAYS } from '../../src/data/extendedCurriculum';

describe('extendedCurriculum モンキーテスト', () => {
  it.each([0, 1, 178, 179, 208, 209, 238, 239, 300, -1])
    ('Day %i で getExtendedPhase がクラッシュしない', (day) => {
      expect(() => getExtendedPhase(day)).not.toThrow();
    });

  it.each([0, 178, 239, -1])
    ('Day %i は拡張日でない', (day) => {
      expect(isExtendedDay(day)).toBe(false);
    });

  it.each([179, 200, 209, 230, 238])
    ('Day %i は拡張日', (day) => {
      expect(isExtendedDay(day)).toBe(true);
      expect(getExtendedCurriculumDay(day)).not.toBeNull();
    });
});

// === useLesson ===
import { buildLessonCards } from '../../src/hooks/useLesson';

describe('buildLessonCards モンキーテスト', () => {
  const courseIds = ['0-6M', '6-18M', '18-36M'] as const;

  it.each([1, 10, 25, 50, 51, 75, 100, 101, 130, 140, 141, 170, 178, 179, 200, 209, 230, 238])
    ('Day %i x 全コースでクラッシュしない', (day) => {
      courseIds.forEach(courseId => {
        expect(() => buildLessonCards({ courseId, dayNumber: day })).not.toThrow();
        const cards = buildLessonCards({ courseId, dayNumber: day });
        expect(cards.length).toBeGreaterThan(0);
        cards.forEach(card => {
          expect(card.count).toBeGreaterThanOrEqual(1);
          expect(card.flashSpeedMs).toBeGreaterThan(0);
        });
      });
    });

  it('全238日 x 全コースで引き算の result が常に >= 1', () => {
    courseIds.forEach(courseId => {
      for (let day = 51; day <= 238; day++) {
        const cards = buildLessonCards({ courseId, dayNumber: day });
        cards.forEach(card => {
          if (card.type === 'equation' && card.operator === '-') {
            expect(card.result).toBeGreaterThanOrEqual(1);
          }
          if (card.type === 'equation') {
            expect(card.operandA).toBeGreaterThanOrEqual(1);
            expect(card.operandB).toBeGreaterThanOrEqual(1);
            expect(card.result).toBeGreaterThanOrEqual(1);
          }
        });
      }
    });
  });

  it('掛け算カード（Day 179-208）の result が常に正', () => {
    const cards = buildLessonCards({ courseId: '6-18M', dayNumber: 190 });
    cards.forEach(card => {
      if (card.operator === '×') {
        expect(card.result).toBeGreaterThanOrEqual(1);
        expect(card.groupSize).toBeGreaterThanOrEqual(1);
        expect(card.groupCount).toBeGreaterThanOrEqual(1);
      }
    });
  });

  it('割り算カード（Day 209-238）の result が常に正で割り切れる', () => {
    const cards = buildLessonCards({ courseId: '6-18M', dayNumber: 220 });
    cards.forEach(card => {
      if (card.operator === '÷') {
        expect(card.result).toBeGreaterThanOrEqual(1);
        expect(card.operandA! % card.operandB!).toBe(0);
      }
    });
  });
});

// === useProgress ===
import { calcNextDay } from '../../src/hooks/useProgress';

describe('calcNextDay モンキーテスト', () => {
  it.each([-100, -1, 0, 1, 100, 178, 179, 237, 238, 239, 500, 9999])
    ('calcNextDay(%i) でクラッシュしない', (day) => {
      expect(() => calcNextDay(day)).not.toThrow();
      const result = calcNextDay(day);
      expect(result).toBeGreaterThanOrEqual(1);
      expect(result).toBeLessThanOrEqual(238);
    });
});

// === useHomeScreen ===
import { buildHomeState } from '../../src/hooks/useHomeScreen';

describe('buildHomeState モンキーテスト', () => {
  it('空のデータ', () => {
    const state = buildHomeState([], [], '2026-03-28', 0);
    expect(state.currentDay).toBe(1);
    expect(state.streak).toBe(0);
    expect(state.isComplete).toBe(false);
  });

  it('全238日完了', () => {
    const progress = Array.from({ length: 238 }, (_, i) => ({
      day_number: i + 1, completed_at: '2026-01-01T00:00:00Z', session_count: 3,
    }));
    const state = buildHomeState(progress, [], '2026-03-28', 0);
    expect(state.isComplete).toBe(true);
  });

  it('todaySessionCount が巨大値', () => {
    const state = buildHomeState([], [], '2026-03-28', 99999);
    expect(state.todayDone).toBe(true);
  });

  it('todaySessionCount が負', () => {
    const state = buildHomeState([], [], '2026-03-28', -1);
    expect(state.todayDone).toBe(false);
  });
});

// === notifications ===
import { isValidTimeString, parseTimeString, buildDailyTrigger } from '../../src/utils/notifications';

describe('notifications モンキーテスト', () => {
  it.each(['', '0', ':', '99:99', 'ab:cd', '24:00', '00:60', '-1:00', '1:2', '001:00'])
    ('isValidTimeString("%s") はfalse', (input) => {
      expect(isValidTimeString(input)).toBe(false);
    });

  it.each(['00:00', '09:00', '12:30', '23:59'])
    ('isValidTimeString("%s") はtrue', (input) => {
      expect(isValidTimeString(input)).toBe(true);
    });

  it('parseTimeString に不正な入力でもクラッシュしない', () => {
    expect(() => parseTimeString('')).not.toThrow();
    expect(() => parseTimeString('abc')).not.toThrow();
  });
});

// === subitizing ===
import { getSubitizingLevel, buildSubitizingCards, getSubitizingDisplayTime } from '../../src/engine/subitizing';

describe('subitizing モンキーテスト', () => {
  it.each([0, 1, 50, 80, 81, 140, 141, 238, -1, 999])
    ('Day %i でクラッシュしない', (day) => {
      expect(() => getSubitizingLevel(day)).not.toThrow();
      expect(() => buildSubitizingCards(day)).not.toThrow();
      const cards = buildSubitizingCards(day);
      expect(cards).toHaveLength(8);
      cards.forEach(c => {
        expect(c.count).toBeGreaterThanOrEqual(1);
        expect(c.displayTimeMs).toBeGreaterThan(0);
      });
    });
});

// === streakFreeze ===
import { applyMonthlyReset, useFreeze, remainingFreezes, DEFAULT_FREEZE_STATE } from '../../src/engine/streakFreeze';

describe('streakFreeze モンキーテスト', () => {
  it('空文字列の月でクラッシュしない', () => {
    expect(() => applyMonthlyReset(DEFAULT_FREEZE_STATE, '')).not.toThrow();
    expect(() => remainingFreezes(DEFAULT_FREEZE_STATE, '')).not.toThrow();
  });

  it('100回フリーズを使おうとしても2回まで', () => {
    let state = DEFAULT_FREEZE_STATE;
    for (let i = 0; i < 100; i++) {
      state = useFreeze(state, `2026-03-${i}`, '2026-03');
    }
    expect(state.usedThisMonth).toBe(2);
    expect(remainingFreezes(state, '2026-03')).toBe(0);
  });
});

// === adaptiveDifficulty ===
import { calcDifficultyLevel, buildAdaptiveNumberPool, generateAdaptiveComparisonPair, calcAdaptiveDifficulty } from '../../src/engine/adaptiveDifficulty';

describe('adaptiveDifficulty モンキーテスト', () => {
  it.each([
    { dayNumber: 0, completionRate: 0, streakLength: 0, totalLearningDays: 0 },
    { dayNumber: -1, completionRate: -1, streakLength: -1, totalLearningDays: -1 },
    { dayNumber: 999, completionRate: 1.5, streakLength: 1000, totalLearningDays: 1000 },
    { dayNumber: 1, completionRate: 0, streakLength: 0, totalLearningDays: 1 },
    { dayNumber: 238, completionRate: 1, streakLength: 238, totalLearningDays: 238 },
  ])('profile %j でクラッシュしない', (profile) => {
    expect(() => calcDifficultyLevel(profile)).not.toThrow();
    const config = calcAdaptiveDifficulty(profile);
    expect(config.weberRatio).toBeGreaterThan(0);
    expect(config.weberRatio).toBeLessThanOrEqual(1);

    const pool = buildAdaptiveNumberPool(config, 10);
    expect(pool.length).toBeGreaterThanOrEqual(10);
    pool.forEach(n => expect(n).toBeGreaterThanOrEqual(1));

    const pair = generateAdaptiveComparisonPair(config);
    expect(pair.left).toBeGreaterThan(0);
    expect(pair.right).toBeGreaterThan(0);
  });
});

// === flashCardDecks ===
import { FLASH_CARD_DECKS, getDeckById } from '../../src/data/flashCardDecks';

describe('flashCardDecks モンキーテスト', () => {
  it('全デッキの全カードに必須フィールドがある', () => {
    FLASH_CARD_DECKS.forEach(deck => {
      expect(deck.id).toBeTruthy();
      expect(deck.title).toBeTruthy();
      expect(deck.cards.length).toBeGreaterThan(0);
      deck.cards.forEach(card => {
        expect(card.front.length).toBeGreaterThan(0);
        expect(card.back.length).toBeGreaterThan(0);
      });
    });
  });

  it('存在しないIDでクラッシュしない', () => {
    expect(getDeckById('')).toBeUndefined();
    expect(getDeckById("'; DROP TABLE")).toBeUndefined();
  });
});

// === ProgressCalendar getPhaseColor ===
describe('ProgressCalendar 全238日のフェーズ色テスト', () => {
  // ProgressCalendar 内の getPhaseColor を間接的にテスト
  // getPhase が Day 1-178 で動作し、getExtendedPhase が 179-238 で動作することを確認
  it('Day 1-178 は基本フェーズ', () => {
    for (let d = 1; d <= 178; d++) {
      expect(() => getPhase(d)).not.toThrow();
    }
  });

  it('Day 179-238 は拡張フェーズ', () => {
    for (let d = 179; d <= 238; d++) {
      expect(getExtendedPhase(d)).not.toBeNull();
    }
  });

  it('Day 239+ はどちらも null/throw', () => {
    expect(getExtendedPhase(239)).toBeNull();
    expect(() => getPhase(239)).toThrow();
  });
});

// === useLessonSession ===
import { isSessionComplete, buildSessionSummary } from '../../src/hooks/useLessonSession';

describe('useLessonSession モンキーテスト', () => {
  it.each([[0,0], [10,0], [10,9], [10,10], [10,11], [0,1], [-1,0]])
    ('isSessionComplete(%i, %i) でクラッシュしない', (total, current) => {
      expect(() => isSessionComplete(total, current)).not.toThrow();
    });

  it('buildSessionSummary に空文字列', () => {
    expect(() => buildSessionSummary('', 0, '', '')).not.toThrow();
  });
});

// === useSettings ===
import { buildSettingsState, DEFAULT_SETTINGS } from '../../src/hooks/useSettings';

describe('useSettings モンキーテスト', () => {
  it('null 入力でデフォルト設定', () => {
    const s = buildSettingsState(null);
    expect(s).toEqual(DEFAULT_SETTINGS);
  });

  it('不完全な SettingsRow でクラッシュしない', () => {
    expect(() => buildSettingsState({
      course_id: '', flash_speed: 0, sound_enabled: 0,
      notification_time: null, baby_birth_date: null, onboarding_completed: 0,
    })).not.toThrow();
  });
});

// === attention ===
import { pickAttentionPattern, pickBackgroundColor, getAttentionDuration, shouldPlayReward, pickDotAnimation } from '../../src/engine/attention';

describe('attention モンキーテスト', () => {
  it('1000回呼んでもクラッシュしない', () => {
    for (let i = 0; i < 1000; i++) {
      expect(() => pickAttentionPattern(i, i)).not.toThrow();
      expect(() => pickBackgroundColor(i)).not.toThrow();
      expect(() => pickDotAnimation(i)).not.toThrow();
    }
  });

  it('負の値でクラッシュしない', () => {
    expect(() => pickAttentionPattern(-1, -1)).not.toThrow();
    expect(() => getAttentionDuration(false)).not.toThrow();
    expect(() => shouldPlayReward(-1)).not.toThrow();
  });
});

// === crossModal ===
import { buildCrossModalSequence, pickCrossModalNumber, buildHapticPattern } from '../../src/engine/crossModal';

describe('crossModal モンキーテスト', () => {
  it.each([0, 1, 5, 10, 50, 100])
    ('count=%i でシーケンス生成', (count) => {
      expect(() => buildCrossModalSequence(count)).not.toThrow();
      const seq = buildCrossModalSequence(count);
      expect(seq).toHaveLength(3);
    });

  it.each([0, 1, 50, 100, 238, -1])
    ('Day %i で pickCrossModalNumber がクラッシュしない', (day) => {
      expect(() => pickCrossModalNumber(day)).not.toThrow();
      const n = pickCrossModalNumber(day);
      expect(n).toBeGreaterThanOrEqual(1);
    });

  it('buildHapticPattern(0, 0) でクラッシュしない', () => {
    expect(buildHapticPattern(0, 0)).toEqual([]);
  });
});

// === xpSystem ===
import { calcSessionXP, totalXP, getRank, getNextRank, rankProgress } from '../../src/engine/xpSystem';

describe('xpSystem モンキーテスト', () => {
  it.each([0, 1, 7, 14, 30, 100, -1])
    ('streak=%i でクラッシュしない', (streak) => {
      expect(() => calcSessionXP(streak, false, false)).not.toThrow();
      expect(() => calcSessionXP(streak, true, true)).not.toThrow();
    });

  it.each([-100, 0, 1, 199, 200, 800, 2000, 5000, 10000, 99999])
    ('totalXP=%i でランク取得', (xp) => {
      expect(() => getRank(xp)).not.toThrow();
      expect(() => getNextRank(xp)).not.toThrow();
      expect(() => rankProgress(xp)).not.toThrow();
      const progress = rankProgress(xp);
      expect(progress).toBeGreaterThanOrEqual(0);
      expect(progress).toBeLessThanOrEqual(100);
    });
});

// === 238日全カリキュラム完走シミュレーション ===
describe('238日完走シミュレーション', () => {
  it('Day 1 から Day 238 まで全て正常にカードが生成される', () => {
    for (let day = 1; day <= 238; day++) {
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      expect(cards.length).toBeGreaterThan(0);

      cards.forEach(card => {
        expect(card.count).toBeGreaterThanOrEqual(0); // dots can be 0 for edge
        expect(card.flashSpeedMs).toBeGreaterThan(0);

        if (card.type === 'equation') {
          expect(card.operandA).toBeGreaterThanOrEqual(1);
          expect(card.operandB).toBeGreaterThanOrEqual(1);
          expect(card.result).toBeGreaterThanOrEqual(1);
        }
      });
    }
  });
});
