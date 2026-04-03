/**
 * 季節・イベント連動コンテンツ（Pro版限定）。
 *
 * 目的: 「毎月新しいコンテンツがある」感を生み出し、
 * 口コミで「今月はクリスマス特別カードが出た！」と話題になる。
 * 買い切りアプリの継続エンゲージメントを維持する仕組み。
 *
 * 季節カードは通常のフラッシュカードに追加で表示される特別デッキ。
 */

import { FlashCardItem } from './flashCardDecks';

export interface SeasonalDeck {
  readonly id: string;
  readonly title: string;
  readonly emoji: string;
  readonly color: string;
  readonly availableMonth: number; // 1-12
  readonly description: string;
  readonly cards: readonly FlashCardItem[];
}

export const SEASONAL_DECKS: readonly SeasonalDeck[] = [
  {
    id: 'new-year',
    title: 'おしょうがつ',
    emoji: '🎍',
    color: '#E53935',
    availableMonth: 1,
    description: 'お正月の言葉を覚えよう',
    cards: [
      { front: '🎍', back: 'かどまつ', reading: 'かどまつ' },
      { front: '🎌', back: 'にほんのはた', reading: 'にほんのはた' },
      { front: '🗻', back: 'ふじさん', reading: 'ふじさん' },
      { front: '🌅', back: 'はつひので', reading: 'はつひので' },
      { front: '🧧', back: 'おとしだま', reading: 'おとしだま' },
      { front: '🎋', back: 'たけ', reading: 'たけ' },
    ],
  },
  {
    id: 'setsubun',
    title: 'せつぶん',
    emoji: '👹',
    color: '#FF5722',
    availableMonth: 2,
    description: '節分の言葉を覚えよう',
    cards: [
      { front: '👹', back: 'おに', reading: 'おに' },
      { front: '🫘', back: 'まめ', reading: 'まめ' },
      { front: '🏠', back: 'おにはそと', reading: 'おにはそと' },
      { front: '😊', back: 'ふくはうち', reading: 'ふくはうち' },
    ],
  },
  {
    id: 'hinamatsuri',
    title: 'ひなまつり',
    emoji: '🎎',
    color: '#E91E63',
    availableMonth: 3,
    description: 'ひな祭りの言葉を覚えよう',
    cards: [
      { front: '🎎', back: 'おひなさま', reading: 'おひなさま' },
      { front: '🌸', back: 'さくら', reading: 'さくら' },
      { front: '🍡', back: 'ひなあられ', reading: 'ひなあられ' },
      { front: '🍑', back: 'もものはな', reading: 'もものはな' },
    ],
  },
  {
    id: 'spring',
    title: 'はる',
    emoji: '🌸',
    color: '#F48FB1',
    availableMonth: 4,
    description: '春の言葉を覚えよう',
    cards: [
      { front: '🌸', back: 'さくら', reading: 'さくら' },
      { front: '🌷', back: 'チューリップ', reading: 'チューリップ' },
      { front: '🐝', back: 'みつばち', reading: 'みつばち' },
      { front: '🦋', back: 'ちょうちょ', reading: 'ちょうちょ' },
      { front: '🐣', back: 'ひよこ', reading: 'ひよこ' },
    ],
  },
  {
    id: 'kodomo-no-hi',
    title: 'こどものひ',
    emoji: '🎏',
    color: '#2196F3',
    availableMonth: 5,
    description: 'こどもの日の言葉を覚えよう',
    cards: [
      { front: '🎏', back: 'こいのぼり', reading: 'こいのぼり' },
      { front: '⚔️', back: 'かぶと', reading: 'かぶと' },
      { front: '🍃', back: 'かしわもち', reading: 'かしわもち' },
      { front: '🎋', back: 'しょうぶ', reading: 'しょうぶ' },
    ],
  },
  {
    id: 'rainy-season',
    title: 'つゆ',
    emoji: '☔',
    color: '#78909C',
    availableMonth: 6,
    description: '梅雨の言葉を覚えよう',
    cards: [
      { front: '☔', back: 'かさ', reading: 'かさ' },
      { front: '🐸', back: 'かえる', reading: 'かえる' },
      { front: '🌧️', back: 'あめ', reading: 'あめ' },
      { front: '🐌', back: 'かたつむり', reading: 'かたつむり' },
      { front: '💧', back: 'しずく', reading: 'しずく' },
    ],
  },
  {
    id: 'tanabata',
    title: 'たなばた',
    emoji: '🎋',
    color: '#7B1FA2',
    availableMonth: 7,
    description: '七夕の言葉を覚えよう',
    cards: [
      { front: '⭐', back: 'ほし', reading: 'ほし' },
      { front: '🎋', back: 'たなばた', reading: 'たなばた' },
      { front: '🌌', back: 'あまのがわ', reading: 'あまのがわ' },
      { front: '📝', back: 'たんざく', reading: 'たんざく' },
    ],
  },
  {
    id: 'summer',
    title: 'なつ',
    emoji: '🌻',
    color: '#FF9800',
    availableMonth: 8,
    description: '夏の言葉を覚えよう',
    cards: [
      { front: '🌻', back: 'ひまわり', reading: 'ひまわり' },
      { front: '🍉', back: 'すいか', reading: 'すいか' },
      { front: '🏊', back: 'プール', reading: 'プール' },
      { front: '🎆', back: 'はなび', reading: 'はなび' },
      { front: '🦗', back: 'せみ', reading: 'せみ' },
      { front: '🍧', back: 'かきごおり', reading: 'かきごおり' },
    ],
  },
  {
    id: 'tsukimi',
    title: 'おつきみ',
    emoji: '🌕',
    color: '#FFC107',
    availableMonth: 9,
    description: 'お月見の言葉を覚えよう',
    cards: [
      { front: '🌕', back: 'おつきさま', reading: 'おつきさま' },
      { front: '🐇', back: 'うさぎ', reading: 'うさぎ' },
      { front: '🍡', back: 'だんご', reading: 'だんご' },
      { front: '🌾', back: 'すすき', reading: 'すすき' },
    ],
  },
  {
    id: 'halloween',
    title: 'ハロウィン',
    emoji: '🎃',
    color: '#FF5722',
    availableMonth: 10,
    description: 'ハロウィンの言葉を覚えよう',
    cards: [
      { front: '🎃', back: 'かぼちゃ', reading: 'かぼちゃ' },
      { front: '👻', back: 'おばけ', reading: 'おばけ' },
      { front: '🦇', back: 'こうもり', reading: 'こうもり' },
      { front: '🍬', back: 'おかし', reading: 'おかし' },
      { front: '🧙', back: 'まじょ', reading: 'まじょ' },
    ],
  },
  {
    id: 'autumn',
    title: 'あき',
    emoji: '🍁',
    color: '#E65100',
    availableMonth: 11,
    description: '秋の言葉を覚えよう',
    cards: [
      { front: '🍁', back: 'もみじ', reading: 'もみじ' },
      { front: '🌰', back: 'くり', reading: 'くり' },
      { front: '🍠', back: 'さつまいも', reading: 'さつまいも' },
      { front: '🍄', back: 'きのこ', reading: 'きのこ' },
      { front: '🦊', back: 'きつね', reading: 'きつね' },
    ],
  },
  {
    id: 'christmas',
    title: 'クリスマス',
    emoji: '🎄',
    color: '#2E7D32',
    availableMonth: 12,
    description: 'クリスマスの言葉を覚えよう',
    cards: [
      { front: '🎄', back: 'ツリー', reading: 'クリスマスツリー' },
      { front: '🎅', back: 'サンタさん', reading: 'サンタさん' },
      { front: '⭐', back: 'ほし', reading: 'ほし' },
      { front: '🎁', back: 'プレゼント', reading: 'プレゼント' },
      { front: '🦌', back: 'トナカイ', reading: 'トナカイ' },
      { front: '⛄', back: 'ゆきだるま', reading: 'ゆきだるま' },
    ],
  },
];

/**
 * 現在の月に対応する季節デッキを取得
 */
export function getCurrentSeasonalDeck(): SeasonalDeck | null {
  const currentMonth = new Date().getMonth() + 1;
  return SEASONAL_DECKS.find((d) => d.availableMonth === currentMonth) ?? null;
}

/**
 * 全ての利用可能な季節デッキを取得（当月 + 前月）
 */
export function getAvailableSeasonalDecks(): SeasonalDeck[] {
  const currentMonth = new Date().getMonth() + 1;
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  return SEASONAL_DECKS.filter((d) => d.availableMonth === currentMonth || d.availableMonth === prevMonth);
}
