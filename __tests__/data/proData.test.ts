import {
  getExtendedPhase,
  getExtendedCurriculumDay,
  isExtendedDay,
  getExtendedScienceCardForDay,
  getExtendedDailyMessage,
  EXTENDED_TOTAL_DAYS,
  EXTENDED_PHASE_INFO,
} from '../../src/data/extendedCurriculum';

import {
  FLASH_CARD_DECKS,
  getDeckById,
} from '../../src/data/flashCardDecks';

import {
  SEASONAL_DECKS,
  getCurrentSeasonalDeck,
  getAvailableSeasonalDecks,
} from '../../src/data/seasonalContent';

// === extendedCurriculum ===

describe('EXTENDED_TOTAL_DAYS', () => {
  it('238日', () => {
    expect(EXTENDED_TOTAL_DAYS).toBe(238);
  });
});

describe('getExtendedPhase', () => {
  it('Day 178 以下は null', () => {
    expect(getExtendedPhase(178)).toBeNull();
    expect(getExtendedPhase(1)).toBeNull();
  });

  it('Day 179-208 は multiplication', () => {
    expect(getExtendedPhase(179)).toBe('multiplication');
    expect(getExtendedPhase(208)).toBe('multiplication');
  });

  it('Day 209-238 は division', () => {
    expect(getExtendedPhase(209)).toBe('division');
    expect(getExtendedPhase(238)).toBe('division');
  });

  it('Day 239+ は null', () => {
    expect(getExtendedPhase(239)).toBeNull();
  });
});

describe('getExtendedCurriculumDay', () => {
  it('Day 179 の掛け算カリキュラムを返す', () => {
    const day = getExtendedCurriculumDay(179);
    expect(day).not.toBeNull();
    expect(day!.phase).toBe('multiplication');
    expect(day!.dotsPerSession).toBe(6);
    expect(day!.equationsPerSession).toBe(4);
  });

  it('Day 209 の割り算カリキュラムを返す', () => {
    const day = getExtendedCurriculumDay(209);
    expect(day).not.toBeNull();
    expect(day!.phase).toBe('division');
  });

  it('範囲外は null', () => {
    expect(getExtendedCurriculumDay(178)).toBeNull();
    expect(getExtendedCurriculumDay(239)).toBeNull();
  });
});

describe('isExtendedDay', () => {
  it('Day 179-238 は true', () => {
    expect(isExtendedDay(179)).toBe(true);
    expect(isExtendedDay(238)).toBe(true);
  });

  it('Day 178 以下は false', () => {
    expect(isExtendedDay(178)).toBe(false);
  });

  it('Day 239 以上は false', () => {
    expect(isExtendedDay(239)).toBe(false);
  });
});

describe('getExtendedScienceCardForDay', () => {
  it('Day 179 にサイエンスカードがある', () => {
    const card = getExtendedScienceCardForDay(179);
    expect(card).not.toBeNull();
    expect(card!.title).toContain('掛け算');
  });

  it('存在しない日は null', () => {
    expect(getExtendedScienceCardForDay(180)).toBeNull();
  });
});

describe('getExtendedDailyMessage', () => {
  it('サイエンスカードがある日はそのタイトル', () => {
    const msg = getExtendedDailyMessage(179, 'multiplication');
    expect(msg).toContain('掛け算');
  });

  it('サイエンスカードがない日は応援メッセージ', () => {
    const msg = getExtendedDailyMessage(180, 'multiplication');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
  });
});

describe('EXTENDED_PHASE_INFO', () => {
  it('multiplication と division の情報がある', () => {
    expect(EXTENDED_PHASE_INFO.multiplication).toBeDefined();
    expect(EXTENDED_PHASE_INFO.division).toBeDefined();
    expect(EXTENDED_PHASE_INFO.multiplication.label).toBe('掛け算期');
    expect(EXTENDED_PHASE_INFO.division.label).toBe('割り算期');
  });
});

// === flashCardDecks ===

describe('FLASH_CARD_DECKS', () => {
  it('17デッキ以上ある', () => {
    expect(FLASH_CARD_DECKS.length).toBeGreaterThanOrEqual(17);
  });

  it('全デッキにユニークなIDがある', () => {
    const ids = FLASH_CARD_DECKS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('全デッキに1枚以上のカードがある', () => {
    FLASH_CARD_DECKS.forEach((deck) => {
      expect(deck.cards.length).toBeGreaterThan(0);
    });
  });

  it('全カードに front, back がある', () => {
    FLASH_CARD_DECKS.forEach((deck) => {
      deck.cards.forEach((card) => {
        expect(typeof card.front).toBe('string');
        expect(typeof card.back).toBe('string');
        expect(card.front.length).toBeGreaterThan(0);
        expect(card.back.length).toBeGreaterThan(0);
      });
    });
  });

  it('language は ja または en', () => {
    FLASH_CARD_DECKS.forEach((deck) => {
      expect(['ja', 'en']).toContain(deck.language);
    });
  });

  it('日本語デッキが11以上ある', () => {
    const jaDecks = FLASH_CARD_DECKS.filter((d) => d.language === 'ja');
    expect(jaDecks.length).toBeGreaterThanOrEqual(11);
  });

  it('英語デッキが5以上ある', () => {
    const enDecks = FLASH_CARD_DECKS.filter((d) => d.language === 'en');
    expect(enDecks.length).toBeGreaterThanOrEqual(5);
  });
});

describe('getDeckById', () => {
  it('存在するIDでデッキを返す', () => {
    expect(getDeckById('animals')).toBeDefined();
    expect(getDeckById('animals')!.title).toBe('どうぶつ');
  });

  it('存在しないIDでundefined', () => {
    expect(getDeckById('nonexistent')).toBeUndefined();
  });

  it('英語デッキも取得できる', () => {
    expect(getDeckById('animals-en')).toBeDefined();
    expect(getDeckById('animals-en')!.language).toBe('en');
  });
});

// === seasonalContent ===

describe('SEASONAL_DECKS', () => {
  it('12ヶ月分ある', () => {
    expect(SEASONAL_DECKS).toHaveLength(12);
  });

  it('各月がユニーク', () => {
    const months = SEASONAL_DECKS.map((d) => d.availableMonth);
    expect(new Set(months).size).toBe(12);
  });

  it('全デッキにカードがある', () => {
    SEASONAL_DECKS.forEach((deck) => {
      expect(deck.cards.length).toBeGreaterThan(0);
    });
  });

  it('availableMonth は 1-12 の範囲', () => {
    SEASONAL_DECKS.forEach((deck) => {
      expect(deck.availableMonth).toBeGreaterThanOrEqual(1);
      expect(deck.availableMonth).toBeLessThanOrEqual(12);
    });
  });
});

describe('getCurrentSeasonalDeck', () => {
  it('現在の月のデッキを返す（null でない）', () => {
    // 12ヶ月分あるので常に非nullのはず
    const deck = getCurrentSeasonalDeck();
    expect(deck).not.toBeNull();
  });
});

describe('getAvailableSeasonalDecks', () => {
  it('1-2個のデッキを返す（当月+前月）', () => {
    const decks = getAvailableSeasonalDecks();
    expect(decks.length).toBeGreaterThanOrEqual(1);
    expect(decks.length).toBeLessThanOrEqual(2);
  });
});
