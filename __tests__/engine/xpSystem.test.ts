import {
  calcSessionXP,
  totalXP,
  getRank,
  getNextRank,
  rankProgress,
} from '../../src/engine/xpSystem';

describe('calcSessionXP', () => {
  it('通常セッション完了で10XP', () => {
    const events = calcSessionXP(1, false, false);
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('session');
    expect(events[0].xp).toBe(10);
  });

  it('1日の最後のセッションで追加30XP', () => {
    const events = calcSessionXP(1, true, false);
    expect(events.some((e) => e.type === 'day_complete')).toBe(true);
    expect(totalXP(events)).toBe(40); // 10 + 30
  });

  it('マイルストーン達成で追加100XP', () => {
    const events = calcSessionXP(1, true, true);
    expect(events.some((e) => e.type === 'milestone')).toBe(true);
    expect(totalXP(events)).toBe(140); // 10 + 30 + 100
  });

  it('7日連続で50XPボーナス', () => {
    const events = calcSessionXP(7, false, false);
    expect(events.some((e) => e.type === 'streak_bonus' && e.xp === 50)).toBe(true);
  });

  it('14日連続で100XPボーナス', () => {
    const events = calcSessionXP(14, false, false);
    expect(events.some((e) => e.type === 'streak_bonus' && e.xp === 100)).toBe(true);
  });

  it('30日連続で200XPボーナス', () => {
    const events = calcSessionXP(30, false, false);
    expect(events.some((e) => e.type === 'streak_bonus' && e.xp === 200)).toBe(true);
  });

  it('ストリーク5日ではボーナスなし', () => {
    const events = calcSessionXP(5, false, false);
    expect(events.filter((e) => e.type === 'streak_bonus')).toHaveLength(0);
  });
});

describe('totalXP', () => {
  it('空配列は0', () => {
    expect(totalXP([])).toBe(0);
  });

  it('複数イベントの合計を返す', () => {
    const events = [
      { type: 'session' as const, xp: 10, label: 'a' },
      { type: 'day_complete' as const, xp: 30, label: 'b' },
    ];
    expect(totalXP(events)).toBe(40);
  });
});

describe('getRank', () => {
  it('0XPはbeginner', () => {
    expect(getRank(0).rank).toBe('beginner');
  });

  it('200XPはexplorer', () => {
    expect(getRank(200).rank).toBe('explorer');
  });

  it('800XPはlearner', () => {
    expect(getRank(800).rank).toBe('learner');
  });

  it('2000XPはachiever', () => {
    expect(getRank(2000).rank).toBe('achiever');
  });

  it('5000XPはmaster', () => {
    expect(getRank(5000).rank).toBe('master');
  });

  it('10000XPはlegend', () => {
    expect(getRank(10000).rank).toBe('legend');
  });

  it('ランク境界値: 199はbeginner、200はexplorer', () => {
    expect(getRank(199).rank).toBe('beginner');
    expect(getRank(200).rank).toBe('explorer');
  });
});

describe('getNextRank', () => {
  it('beginnerの次はexplorer', () => {
    expect(getNextRank(0)?.rank).toBe('explorer');
  });

  it('legendの次はnull', () => {
    expect(getNextRank(10000)).toBeNull();
  });
});

describe('rankProgress', () => {
  it('ランク最低値は0%', () => {
    expect(rankProgress(0)).toBe(0);
  });

  it('ランク中間は50%付近', () => {
    // beginner 0-199, midpoint 100
    expect(rankProgress(100)).toBe(50);
  });

  it('legendは100%', () => {
    expect(rankProgress(10000)).toBe(100);
  });
});
