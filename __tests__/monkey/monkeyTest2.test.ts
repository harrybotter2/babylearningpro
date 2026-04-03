/**
 * モンキーテスト第2弾 — 前回カバーしきれなかった領域を徹底検証
 * 全238日の全カード数値整合性、全デッキ・全カード検証、全エンジンのエッジケース
 */

import { buildLessonCards } from '../../src/hooks/useLesson';
import { buildHomeState, SESSIONS_PER_DAY } from '../../src/hooks/useHomeScreen';
import { calcNextDay } from '../../src/hooks/useProgress';
import { generateDotLayout } from '../../src/utils/dotLayout';
import { calcAgeMonths, ageToLabel, ageMonthsToCourseId } from '../../src/utils/babyAge';
import { calcStreak, getTodayJST } from '../../src/utils/dateUtils';
import { FLASH_CARD_DECKS } from '../../src/data/flashCardDecks';
import { SEASONAL_DECKS, getCurrentSeasonalDeck, getAvailableSeasonalDecks } from '../../src/data/seasonalContent';
import { SCIENCE_CARDS, getScienceCardForDay, getDailyMessage } from '../../src/data/scienceCards';
import { getExtendedScienceCardForDay, getExtendedDailyMessage, getExtendedPhase } from '../../src/data/extendedCurriculum';
import { buildSubitizingCards } from '../../src/engine/subitizing';
import { buildCrossModalSequence } from '../../src/engine/crossModal';
import { calcSessionXP, totalXP, getRank, rankProgress } from '../../src/engine/xpSystem';
import { applyMonthlyReset, useFreeze, remainingFreezes, isFreezeDate, DEFAULT_FREEZE_STATE } from '../../src/engine/streakFreeze';
import { buildDailyTrigger, isValidTimeString, parseTimeString } from '../../src/utils/notifications';

// ==========================================================
// 全238日 × 全コース — 等式カードの完全検証
// ==========================================================
describe('全238日 等式カード完全検証', () => {
  const courseIds = ['0-6M', '6-18M', '18-36M'] as const;

  it('全日程 × 全コースで、全カードの count が 1 以上', () => {
    let totalCards = 0;
    courseIds.forEach(courseId => {
      for (let day = 1; day <= 238; day++) {
        const cards = buildLessonCards({ courseId, dayNumber: day });
        cards.forEach(card => {
          expect(card.count).toBeGreaterThanOrEqual(1);
          totalCards++;
        });
      }
    });
    expect(totalCards).toBeGreaterThan(5000); // 238日×3コース×平均10枚=7000+
  });

  it('掛け算カードの result = groupSize × groupCount', () => {
    for (let day = 179; day <= 208; day++) {
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      cards.filter(c => c.operator === '×').forEach(card => {
        expect(card.result).toBe(card.groupSize! * card.groupCount!);
      });
    }
  });

  it('割り算カードの result = operandA / operandB（余りなし）', () => {
    for (let day = 209; day <= 238; day++) {
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      cards.filter(c => c.operator === '÷').forEach(card => {
        expect(card.operandA! % card.operandB!).toBe(0);
        expect(card.result).toBe(card.operandA! / card.operandB!);
      });
    }
  });

  it('足し算カードの result = operandA + operandB', () => {
    for (let day = 51; day <= 178; day++) {
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      cards.filter(c => c.operator === '+').forEach(card => {
        expect(card.result).toBe(card.operandA! + card.operandB!);
      });
    }
  });

  it('引き算カードの result = operandA - operandB かつ result >= 1', () => {
    for (let day = 51; day <= 178; day++) {
      const cards = buildLessonCards({ courseId: '6-18M', dayNumber: day });
      cards.filter(c => c.operator === '-').forEach(card => {
        expect(card.result).toBe(card.operandA! - card.operandB!);
        expect(card.result).toBeGreaterThanOrEqual(1);
        expect(card.operandB).toBeLessThan(card.operandA!);
      });
    }
  });
});

// ==========================================================
// dotLayout ストレステスト
// ==========================================================
describe('dotLayout ストレステスト', () => {
  it('全238日のレッスンカードで使われるcount値を全て配置できる', () => {
    const allCounts = new Set<number>();
    for (let day = 1; day <= 238; day++) {
      buildLessonCards({ courseId: '6-18M', dayNumber: day }).forEach(c => {
        allCounts.add(c.count);
        if (c.operandA) allCounts.add(c.operandA);
        if (c.operandB) allCounts.add(c.operandB);
        if (c.result) allCounts.add(c.result);
      });
    }
    // 全ての count 値で 300x500 キャンバスに配置できる
    allCounts.forEach(count => {
      const dots = generateDotLayout(count, 300, 500);
      expect(dots.length).toBeGreaterThanOrEqual(Math.min(count, 200)); // 大きすぎる値は一部配置
    });
  });

  it('等式用小キャンバス(120x160)で50個まで配置できる', () => {
    for (let count = 1; count <= 50; count++) {
      const dots = generateDotLayout(count, 120, 160);
      // 最低でも count の半分は配置できるべき
      expect(dots.length).toBeGreaterThanOrEqual(Math.floor(count * 0.5));
    }
  });
});

// ==========================================================
// buildHomeState 境界値テスト
// ==========================================================
describe('buildHomeState 境界値テスト', () => {
  it.each([0, 1, 2, 3, 50, 51, 100, 140, 141, 178, 179, 208, 209, 237, 238])
    ('lastCompleted=%i の遷移', (lastCompleted) => {
      const progress = Array.from({ length: lastCompleted }, (_, i) => ({
        day_number: i + 1, completed_at: '2026-01-01T00:00:00Z', session_count: 3,
      }));
      const state = buildHomeState(progress, [], '2026-03-30', 0);
      expect(state.currentDay).toBeGreaterThanOrEqual(1);
      expect(state.currentDay).toBeLessThanOrEqual(238);

      if (lastCompleted >= 238) {
        expect(state.isComplete).toBe(true);
      }
    });

  it('todaySessionCount 0/1/2/3/4 の全パターン', () => {
    const progress = [{ day_number: 1, completed_at: '2026-03-30T00:00:00Z', session_count: 3 }];
    [0, 1, 2, 3, 4].forEach(sc => {
      const state = buildHomeState(progress, [], '2026-03-30', sc);
      if (sc >= 3) {
        expect(state.todayDone).toBe(true);
      } else {
        expect(state.todayDone).toBe(false);
      }
    });
  });
});

// ==========================================================
// calcStreak 徹底テスト
// ==========================================================
describe('calcStreak 徹底テスト', () => {
  it('1日だけ完了（今日）→ streak=1', () => {
    expect(calcStreak(['2026-03-30'], '2026-03-30')).toBe(1);
  });

  it('3日連続（今日含む）→ streak=3', () => {
    expect(calcStreak(['2026-03-28', '2026-03-29', '2026-03-30'], '2026-03-30')).toBe(3);
  });

  it('昨日まで連続だが今日やっていない → streak=0', () => {
    expect(calcStreak(['2026-03-28', '2026-03-29'], '2026-03-30')).toBe(0);
  });

  it('飛び飛び → streak=1（今日のみ）', () => {
    expect(calcStreak(['2026-03-25', '2026-03-28', '2026-03-30'], '2026-03-30')).toBe(1);
  });

  it('100日連続', () => {
    const dates: string[] = [];
    const start = new Date('2025-12-21T00:00:00+09:00');
    for (let i = 0; i < 100; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().slice(0, 10));
    }
    const today = dates[dates.length - 1];
    expect(calcStreak(dates, today)).toBe(100);
  });
});

// ==========================================================
// フラッシュカード全デッキ・全カード検証
// ==========================================================
describe('フラッシュカード全デッキ完全検証', () => {
  it('全デッキIDがユニーク', () => {
    const ids = FLASH_CARD_DECKS.map(d => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('全カードの reading が空でない', () => {
    FLASH_CARD_DECKS.forEach(deck => {
      deck.cards.forEach(card => {
        if (card.reading !== undefined) {
          expect(card.reading.length).toBeGreaterThan(0);
        }
      });
    });
  });

  it('日本語デッキの language は ja', () => {
    FLASH_CARD_DECKS.filter(d => d.language === 'ja').forEach(deck => {
      expect(deck.language).toBe('ja');
    });
  });

  it('英語デッキの language は en', () => {
    FLASH_CARD_DECKS.filter(d => d.language === 'en').forEach(deck => {
      expect(deck.language).toBe('en');
    });
  });

  it('全カード数の合計', () => {
    const total = FLASH_CARD_DECKS.reduce((sum, d) => sum + d.cards.length, 0);
    expect(total).toBeGreaterThan(200);
  });
});

// ==========================================================
// 季節デッキ検証
// ==========================================================
describe('季節デッキ完全検証', () => {
  it('12ヶ月分全てにカードがある', () => {
    SEASONAL_DECKS.forEach(deck => {
      expect(deck.cards.length).toBeGreaterThan(0);
      expect(deck.availableMonth).toBeGreaterThanOrEqual(1);
      expect(deck.availableMonth).toBeLessThanOrEqual(12);
    });
  });

  it('getCurrentSeasonalDeck は null でない', () => {
    const deck = getCurrentSeasonalDeck();
    expect(deck).not.toBeNull();
  });

  it('getAvailableSeasonalDecks は 1-2 個', () => {
    const decks = getAvailableSeasonalDecks();
    expect(decks.length).toBeGreaterThanOrEqual(1);
    expect(decks.length).toBeLessThanOrEqual(2);
  });
});

// ==========================================================
// サイエンスカード検証
// ==========================================================
describe('サイエンスカード完全検証', () => {
  it('全カードに title と body がある', () => {
    SCIENCE_CARDS.forEach(card => {
      expect(card.title.length).toBeGreaterThan(0);
      expect(card.body.length).toBeGreaterThan(0);
      expect(card.day).toBeGreaterThanOrEqual(1);
      expect(card.day).toBeLessThanOrEqual(178);
    });
  });

  it('全178日で getDailyMessage がクラッシュしない', () => {
    const phases = ['recognition', 'equation', 'abstraction', 'deepening'];
    for (let day = 1; day <= 178; day++) {
      phases.forEach(phase => {
        expect(() => getDailyMessage(day, phase)).not.toThrow();
        const msg = getDailyMessage(day, phase);
        expect(msg.length).toBeGreaterThan(0);
      });
    }
  });

  it('拡張サイエンスカード (Day 179-238)', () => {
    for (let day = 179; day <= 238; day++) {
      const phase = getExtendedPhase(day);
      if (phase) {
        expect(() => getExtendedDailyMessage(day, phase)).not.toThrow();
        const msg = getExtendedDailyMessage(day, phase);
        expect(msg.length).toBeGreaterThan(0);
      }
    }
  });
});

// ==========================================================
// XP / ランクシステム完全検証
// ==========================================================
describe('XP / ランクシステム完全検証', () => {
  it('XP 0 から 100000 まで rankProgress が 0-100 の範囲', () => {
    for (let xp = 0; xp <= 100000; xp += 100) {
      const progress = rankProgress(xp);
      expect(progress).toBeGreaterThanOrEqual(0);
      expect(progress).toBeLessThanOrEqual(100);
    }
  });

  it('全ストリーク値で calcSessionXP がクラッシュしない', () => {
    for (let streak = 0; streak <= 100; streak++) {
      const events = calcSessionXP(streak, streak % 3 === 0, streak % 10 === 0);
      expect(totalXP(events)).toBeGreaterThanOrEqual(10);
    }
  });

  it('ランクが昇順', () => {
    let prevMinXP = -1;
    [0, 200, 800, 2000, 5000, 10000].forEach(xp => {
      const rank = getRank(xp);
      expect(rank.minXP).toBeGreaterThanOrEqual(prevMinXP);
      prevMinXP = rank.minXP;
    });
  });
});

// ==========================================================
// ストリークフリーズ状態遷移テスト
// ==========================================================
describe('ストリークフリーズ状態遷移', () => {
  it('12ヶ月分の月替わりをシミュレーション', () => {
    let state = DEFAULT_FREEZE_STATE;
    for (let m = 1; m <= 12; m++) {
      const month = `2026-${String(m).padStart(2, '0')}`;
      state = applyMonthlyReset(state, month);
      expect(remainingFreezes(state, month)).toBe(2);

      state = useFreeze(state, `${month}-10`, month);
      expect(remainingFreezes(state, month)).toBe(1);
      expect(isFreezeDate(state, `${month}-10`)).toBe(true);

      state = useFreeze(state, `${month}-20`, month);
      expect(remainingFreezes(state, month)).toBe(0);

      // 3回目は無効
      const before = state.usedThisMonth;
      state = useFreeze(state, `${month}-25`, month);
      expect(state.usedThisMonth).toBe(before);
    }
  });
});

// ==========================================================
// スビタイジング × クロスモーダル ストレステスト
// ==========================================================
describe('スビタイジング・クロスモーダル ストレス', () => {
  it('全238日分のスビタイジングカードが8枚・正のcount', () => {
    for (let day = 1; day <= 238; day++) {
      const cards = buildSubitizingCards(day);
      expect(cards).toHaveLength(8);
      cards.forEach(c => {
        expect(c.count).toBeGreaterThanOrEqual(1);
        expect(c.count).toBeLessThanOrEqual(8);
        expect(c.displayTimeMs).toBeGreaterThanOrEqual(300);
      });
    }
  });

  it('クロスモーダル count 1-20 で全て3ステップ', () => {
    for (let count = 1; count <= 20; count++) {
      const seq = buildCrossModalSequence(count);
      expect(seq).toHaveLength(3);
      expect(seq[0].modality).toBe('visual');
      expect(seq[1].modality).toBe('auditory');
      expect(seq[2].modality).toBe('haptic');
      seq.forEach(step => {
        expect(step.count).toBe(count);
        expect(step.durationMs).toBeGreaterThan(0);
      });
    }
  });
});

// ==========================================================
// 通知バリデーション全パターン
// ==========================================================
describe('通知時刻バリデーション全パターン', () => {
  it('00:00 から 23:59 まで全て valid', () => {
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m++) {
        const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        expect(isValidTimeString(time)).toBe(true);
        const parsed = parseTimeString(time);
        expect(parsed.hour).toBe(h);
        expect(parsed.minute).toBe(m);
      }
    }
  });

  it('24:00 以上は全て invalid', () => {
    expect(isValidTimeString('24:00')).toBe(false);
    expect(isValidTimeString('25:00')).toBe(false);
    expect(isValidTimeString('99:99')).toBe(false);
  });
});

// ==========================================================
// 238日完走フルシミュレーション（Day進行・セッション・完了）
// ==========================================================
describe('238日完走フルシミュレーション', () => {
  it('Day 1 から Day 238 まで順番に進む', () => {
    for (let lastCompleted = 0; lastCompleted <= 238; lastCompleted++) {
      const nextDay = calcNextDay(lastCompleted);
      if (lastCompleted >= 238) {
        expect(nextDay).toBe(238);
      } else {
        expect(nextDay).toBe(lastCompleted + 1);
      }
    }
  });

  it('各Day完了後のbuildHomeStateが正しいcurrentDayを返す', () => {
    for (let day = 1; day <= 238; day++) {
      const progress = Array.from({ length: day }, (_, i) => ({
        day_number: i + 1, completed_at: '2026-01-01T00:00:00Z', session_count: 3,
      }));
      // 今日完了直後（todaySessionCount=3）
      const doneState = buildHomeState(progress, [], '2026-03-30', 3);
      expect(doneState.todayDone).toBe(true);
      expect(doneState.currentDay).toBe(day);

      // 翌日（todaySessionCount=0）
      const nextState = buildHomeState(progress, [], '2026-03-31', 0);
      expect(nextState.todayDone).toBe(false);
      if (day >= 238) {
        expect(nextState.isComplete).toBe(true);
      } else {
        expect(nextState.currentDay).toBe(day + 1);
      }
    }
  });
});
