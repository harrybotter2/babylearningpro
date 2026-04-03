import {
  applyMonthlyReset,
  useFreeze,
  remainingFreezes,
  isFreezeDate,
  MAX_FREEZES_PER_MONTH,
  DEFAULT_FREEZE_STATE,
} from '../../src/engine/streakFreeze';

describe('applyMonthlyReset', () => {
  it('同じ月ならリセットしない', () => {
    const state = { usedThisMonth: 2, lastResetMonth: '2026-03', freezeDates: ['2026-03-01'] };
    const result = applyMonthlyReset(state, '2026-03');
    expect(result.usedThisMonth).toBe(2);
    expect(result.freezeDates).toHaveLength(1);
  });

  it('異なる月ならリセットする', () => {
    const state = { usedThisMonth: 2, lastResetMonth: '2026-02', freezeDates: ['2026-02-15'] };
    const result = applyMonthlyReset(state, '2026-03');
    expect(result.usedThisMonth).toBe(0);
    expect(result.freezeDates).toHaveLength(0);
    expect(result.lastResetMonth).toBe('2026-03');
  });

  it('初回（空文字列）でもリセットする', () => {
    const result = applyMonthlyReset(DEFAULT_FREEZE_STATE, '2026-03');
    expect(result.usedThisMonth).toBe(0);
    expect(result.lastResetMonth).toBe('2026-03');
  });
});

describe('useFreeze', () => {
  it('1回目のフリーズを使用できる', () => {
    const result = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-15', '2026-03');
    expect(result.usedThisMonth).toBe(1);
    expect(result.freezeDates).toContain('2026-03-15');
  });

  it('2回目のフリーズを使用できる', () => {
    const state1 = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-10', '2026-03');
    const state2 = useFreeze(state1, '2026-03-15', '2026-03');
    expect(state2.usedThisMonth).toBe(2);
    expect(state2.freezeDates).toHaveLength(2);
  });

  it('3回目は使用できない（上限2回）', () => {
    const state1 = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-10', '2026-03');
    const state2 = useFreeze(state1, '2026-03-15', '2026-03');
    const state3 = useFreeze(state2, '2026-03-20', '2026-03');
    expect(state3.usedThisMonth).toBe(2);
    expect(state3.freezeDates).toHaveLength(2);
  });

  it('月が変われば再び使用可能', () => {
    const state1 = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-10', '2026-03');
    const state2 = useFreeze(state1, '2026-03-15', '2026-03');
    const state3 = useFreeze(state2, '2026-04-01', '2026-04');
    expect(state3.usedThisMonth).toBe(1);
  });
});

describe('remainingFreezes', () => {
  it('未使用なら2回残り', () => {
    expect(remainingFreezes(DEFAULT_FREEZE_STATE, '2026-03')).toBe(MAX_FREEZES_PER_MONTH);
  });

  it('1回使用後は1回残り', () => {
    const state = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-10', '2026-03');
    expect(remainingFreezes(state, '2026-03')).toBe(1);
  });

  it('2回使用後は0回', () => {
    const s1 = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-10', '2026-03');
    const s2 = useFreeze(s1, '2026-03-15', '2026-03');
    expect(remainingFreezes(s2, '2026-03')).toBe(0);
  });
});

describe('isFreezeDate', () => {
  it('フリーズ適用日はtrue', () => {
    const state = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-15', '2026-03');
    expect(isFreezeDate(state, '2026-03-15')).toBe(true);
  });

  it('フリーズ非適用日はfalse', () => {
    const state = useFreeze(DEFAULT_FREEZE_STATE, '2026-03-15', '2026-03');
    expect(isFreezeDate(state, '2026-03-16')).toBe(false);
  });

  it('空状態は常にfalse', () => {
    expect(isFreezeDate(DEFAULT_FREEZE_STATE, '2026-03-15')).toBe(false);
  });
});

describe('MAX_FREEZES_PER_MONTH', () => {
  it('月2回', () => {
    expect(MAX_FREEZES_PER_MONTH).toBe(2);
  });
});
