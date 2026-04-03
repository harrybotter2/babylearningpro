import {
  pickAttentionPattern,
  pickBackgroundColor,
  getAttentionDuration,
  shouldPlayReward,
  pickDotAnimation,
  BACKGROUND_COLORS,
  ATTENTION_EMOJIS,
  DEFAULT_ATTENTION_STATE,
} from '../../src/engine/attention';

describe('pickAttentionPattern', () => {
  it('有効なパターンを返す', () => {
    const validPatterns = ['pulse', 'spiral', 'bounce', 'peek', 'sparkle'];
    for (let i = 0; i < 20; i++) {
      const pattern = pickAttentionPattern(i, 1);
      expect(validPatterns).toContain(pattern);
    }
  });

  it('同じcardIndex+dayNumberで同じパターンを返す（決定的）', () => {
    const p1 = pickAttentionPattern(3, 10);
    const p2 = pickAttentionPattern(3, 10);
    expect(p1).toBe(p2);
  });

  it('異なるcardIndexで異なるパターンになりうる', () => {
    const patterns = new Set(Array.from({ length: 5 }, (_, i) => pickAttentionPattern(i, 1)));
    expect(patterns.size).toBeGreaterThan(1);
  });
});

describe('pickBackgroundColor', () => {
  it('BACKGROUND_COLORSから選択される', () => {
    for (let i = 0; i < 10; i++) {
      expect(BACKGROUND_COLORS).toContain(pickBackgroundColor(i));
    }
  });

  it('ローテーションする（6色分）', () => {
    const colors = Array.from({ length: 6 }, (_, i) => pickBackgroundColor(i));
    expect(new Set(colors).size).toBe(6);
  });

  it('7枚目は1枚目と同じ', () => {
    expect(pickBackgroundColor(6)).toBe(pickBackgroundColor(0));
  });
});

describe('getAttentionDuration', () => {
  it('focusAssist OFF で 600ms', () => {
    expect(getAttentionDuration(false)).toBe(600);
  });

  it('focusAssist ON で 1200ms', () => {
    expect(getAttentionDuration(true)).toBe(1200);
  });
});

describe('shouldPlayReward', () => {
  it('cardIndex 0 は false', () => {
    expect(shouldPlayReward(0)).toBe(false);
  });

  it('cardIndex 3 は true（3の倍数）', () => {
    expect(shouldPlayReward(3)).toBe(true);
  });

  it('cardIndex 6 は true', () => {
    expect(shouldPlayReward(6)).toBe(true);
  });

  it('cardIndex 1, 2, 4, 5 は false', () => {
    expect(shouldPlayReward(1)).toBe(false);
    expect(shouldPlayReward(2)).toBe(false);
    expect(shouldPlayReward(4)).toBe(false);
    expect(shouldPlayReward(5)).toBe(false);
  });
});

describe('pickDotAnimation', () => {
  it('有効なアニメーションタイプを返す', () => {
    const valid = ['fade', 'pop', 'bounce', 'scatter'];
    for (let i = 0; i < 10; i++) {
      expect(valid).toContain(pickDotAnimation(i));
    }
  });

  it('4枚でローテーション', () => {
    const anims = Array.from({ length: 4 }, (_, i) => pickDotAnimation(i));
    expect(new Set(anims).size).toBe(4);
  });
});

describe('ATTENTION_EMOJIS', () => {
  it('8種類ある', () => {
    expect(ATTENTION_EMOJIS).toHaveLength(8);
  });
});

describe('DEFAULT_ATTENTION_STATE', () => {
  it('focusAssist は false', () => {
    expect(DEFAULT_ATTENTION_STATE.focusAssist).toBe(false);
  });

  it('attentionGetterEnabled は true', () => {
    expect(DEFAULT_ATTENTION_STATE.attentionGetterEnabled).toBe(true);
  });
});
