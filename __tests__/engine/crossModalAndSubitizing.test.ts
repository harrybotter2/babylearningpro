import {
  buildCrossModalSequence,
  shouldIncludeCrossModal,
  pickCrossModalNumber,
  buildHapticPattern,
  buildAudioPattern,
} from '../../src/engine/crossModal';

import {
  getSubitizingLevel,
  buildSubitizingCards,
  getSubitizingDisplayTime,
} from '../../src/engine/subitizing';

// === crossModal ===

describe('buildCrossModalSequence', () => {
  it('3ステップ（視覚→聴覚→触覚）を返す', () => {
    const steps = buildCrossModalSequence(5);
    expect(steps).toHaveLength(3);
    expect(steps[0].modality).toBe('visual');
    expect(steps[1].modality).toBe('auditory');
    expect(steps[2].modality).toBe('haptic');
  });

  it('全ステップが同じ count を持つ', () => {
    const steps = buildCrossModalSequence(7);
    steps.forEach((s) => expect(s.count).toBe(7));
  });

  it('durationMs が正の値', () => {
    const steps = buildCrossModalSequence(3);
    steps.forEach((s) => expect(s.durationMs).toBeGreaterThan(0));
  });

  it('聴覚・触覚の intervalMs が正の値', () => {
    const steps = buildCrossModalSequence(4);
    expect(steps[1].intervalMs).toBeGreaterThan(0);
    expect(steps[2].intervalMs).toBeGreaterThan(0);
  });

  it('視覚の intervalMs は 0', () => {
    const steps = buildCrossModalSequence(4);
    expect(steps[0].intervalMs).toBe(0);
  });
});

describe('shouldIncludeCrossModal', () => {
  it('Day 50 以下は false', () => {
    expect(shouldIncludeCrossModal(1)).toBe(false);
    expect(shouldIncludeCrossModal(50)).toBe(false);
  });

  it('Day 51 以上は true', () => {
    expect(shouldIncludeCrossModal(51)).toBe(true);
    expect(shouldIncludeCrossModal(178)).toBe(true);
    expect(shouldIncludeCrossModal(238)).toBe(true);
  });
});

describe('pickCrossModalNumber', () => {
  it('Day 1-80 で 1-4 の範囲', () => {
    for (let i = 0; i < 50; i++) {
      const n = pickCrossModalNumber(30);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(4);
    }
  });

  it('Day 81-140 で 1-6 の範囲', () => {
    for (let i = 0; i < 50; i++) {
      const n = pickCrossModalNumber(100);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(6);
    }
  });

  it('Day 141+ で 1-8 の範囲', () => {
    for (let i = 0; i < 50; i++) {
      const n = pickCrossModalNumber(178);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(8);
    }
  });
});

describe('buildHapticPattern', () => {
  it('count 分のタイミング配列を返す', () => {
    const pattern = buildHapticPattern(5, 200);
    expect(pattern).toHaveLength(5);
  });

  it('最初のタイミングは 0', () => {
    expect(buildHapticPattern(3, 200)[0]).toBe(0);
  });

  it('間隔が正しい', () => {
    const pattern = buildHapticPattern(4, 300);
    expect(pattern).toEqual([0, 300, 600, 900]);
  });
});

describe('buildAudioPattern', () => {
  it('count 分のタイミング配列を返す', () => {
    expect(buildAudioPattern(3, 250)).toEqual([0, 250, 500]);
  });
});

// === subitizing ===

describe('getSubitizingLevel', () => {
  it('Day 1-80 → Level 1', () => {
    expect(getSubitizingLevel(1)).toBe(1);
    expect(getSubitizingLevel(80)).toBe(1);
  });

  it('Day 81-140 → Level 2', () => {
    expect(getSubitizingLevel(81)).toBe(2);
    expect(getSubitizingLevel(140)).toBe(2);
  });

  it('Day 141+ → Level 3', () => {
    expect(getSubitizingLevel(141)).toBe(3);
    expect(getSubitizingLevel(238)).toBe(3);
  });
});

describe('buildSubitizingCards', () => {
  it('8枚のカードを返す', () => {
    const cards = buildSubitizingCards(50);
    expect(cards).toHaveLength(8);
  });

  it('Level 1 のカードは count 1-4', () => {
    const cards = buildSubitizingCards(30);
    cards.forEach((c) => {
      expect(c.count).toBeGreaterThanOrEqual(1);
      expect(c.count).toBeLessThanOrEqual(4);
    });
  });

  it('Level 2 のカードは count 1-6', () => {
    const cards = buildSubitizingCards(100);
    cards.forEach((c) => {
      expect(c.count).toBeGreaterThanOrEqual(1);
      expect(c.count).toBeLessThanOrEqual(6);
    });
  });

  it('Level 3 のカードは count 1-8', () => {
    const cards = buildSubitizingCards(178);
    cards.forEach((c) => {
      expect(c.count).toBeGreaterThanOrEqual(1);
      expect(c.count).toBeLessThanOrEqual(8);
    });
  });

  it('displayTimeMs が正の値', () => {
    const cards = buildSubitizingCards(50);
    cards.forEach((c) => expect(c.displayTimeMs).toBeGreaterThan(0));
  });

  it('dotColor と dotShape を持つ', () => {
    const cards = buildSubitizingCards(50);
    cards.forEach((c) => {
      expect(typeof c.dotColor).toBe('string');
      expect(['circle', 'star', 'square', 'triangle']).toContain(c.dotShape);
    });
  });
});

describe('getSubitizingDisplayTime', () => {
  it('Level 1 は 500ms', () => {
    expect(getSubitizingDisplayTime(1)).toBe(500);
  });

  it('Level 2 は 400ms', () => {
    expect(getSubitizingDisplayTime(2)).toBe(400);
  });

  it('Level 3 は 300ms', () => {
    expect(getSubitizingDisplayTime(3)).toBe(300);
  });
});
