/**
 * 拡張カリキュラム（Pro版限定）: Day 179-238
 * 掛け算（30日）、割り算（30日）の2フェーズ。
 * 基本カリキュラム(178日)を完走した親子向けの追加コンテンツ。
 *
 * 分数は0-3歳の対象年齢では科学的根拠が不十分なため除外。
 */

import { Phase } from './curriculum';

export type ExtendedPhase = 'multiplication' | 'division';
export type AllPhase = Phase | ExtendedPhase;

export const EXTENDED_TOTAL_DAYS = 238; // 178 + 60日

export interface ExtendedCurriculumDay {
  readonly dayNumber: number;
  readonly phase: ExtendedPhase;
  readonly dotsPerSession: number;
  readonly sessionsPerDay: number;
  readonly equationsPerSession: number;
}

const EXTENDED_PHASE_RANGES: readonly { phase: ExtendedPhase; from: number; to: number }[] = [
  { phase: 'multiplication', from: 179, to: 208 }, // 30日
  { phase: 'division',       from: 209, to: 238 }, // 30日
];

export const EXTENDED_PHASE_INFO: Record<ExtendedPhase, { label: string; emoji: string; color: string }> = {
  multiplication: { label: '掛け算期', emoji: '✖', color: '#00BCD4' },
  division:       { label: '割り算期', emoji: '➗', color: '#8BC34A' },
};

export function getExtendedPhase(dayNumber: number): ExtendedPhase | null {
  const found = EXTENDED_PHASE_RANGES.find((r) => dayNumber >= r.from && dayNumber <= r.to);
  return found?.phase ?? null;
}

export function getExtendedCurriculumDay(dayNumber: number): ExtendedCurriculumDay | null {
  const phase = getExtendedPhase(dayNumber);
  if (!phase) return null;

  switch (phase) {
    case 'multiplication':
      return { dayNumber, phase, dotsPerSession: 6, sessionsPerDay: 3, equationsPerSession: 4 };
    case 'division':
      return { dayNumber, phase, dotsPerSession: 6, sessionsPerDay: 3, equationsPerSession: 4 };
  }
}

export function isExtendedDay(dayNumber: number): boolean {
  return dayNumber >= 179 && dayNumber <= EXTENDED_TOTAL_DAYS;
}

/**
 * 拡張カリキュラム用のサイエンスカード
 */
export interface ExtendedScienceCard {
  readonly day: number;
  readonly title: string;
  readonly body: string;
}

export const EXTENDED_SCIENCE_CARDS: readonly ExtendedScienceCard[] = [
  {
    day: 179,
    title: '掛け算フェーズ開始！',
    body: '178日間の基礎プログラムを完走した皆さん、おめでとうございます。Pro版では掛け算・割り算をドットで体験していきます。掛け算は「同じ数のグループが何個あるか」を量として見せます。',
  },
  {
    day: 190,
    title: '掛け算を「まとまり」として見せる',
    body: '3×4 は「3つのドットが4グループ」。子どもの脳は掛け算を暗記するのではなく、量のパターンとして直感的に理解します。',
  },
  {
    day: 209,
    title: '割り算フェーズ開始！',
    body: '割り算は「分ける」体験。12個のドットを3つに等分する様子を見せることで、割り算の概念が量として入ります。',
  },
  {
    day: 220,
    title: '割り算の直感的理解',
    body: '割り算を理解した脳は、将来の分数や比率の学習がスムーズになります。12÷4=3 を「12個を4つに分けると3個ずつ」として量で体験しています。',
  },
  {
    day: 230,
    title: 'もうすぐ拡張カリキュラム完了！',
    body: '238日間の学習プログラムが間もなく完了します。足し算から掛け算・割り算まで、数の世界を量として体験したお子さんの脳には、豊かな数感覚の土台が育っています。',
  },
  {
    day: 238,
    title: '全カリキュラム完走！',
    body: '238日間、本当にお疲れさまでした。基礎から掛け算・割り算まで、すべてをドットで体験しました。これからのお子さんの数学的成長が楽しみです！',
  },
];

const extendedCardMap = new Map(EXTENDED_SCIENCE_CARDS.map((c) => [c.day, c]));

export function getExtendedScienceCardForDay(day: number): ExtendedScienceCard | null {
  return extendedCardMap.get(day) ?? null;
}

const EXTENDED_ENCOURAGEMENT: Record<ExtendedPhase, readonly string[]> = {
  multiplication: [
    '掛け算を量で感じるフェーズです。毎日続けましょう。',
    '「3が4つ」を目で見て体感しています。',
    '掛け算はパターン認識。脳が自然に理解していきます。',
    '量として掛け算を体験できる貴重な時期です。',
    '今日もお疲れさまでした。掛け算が身体に染み込んでいます。',
  ],
  division: [
    '割り算を「分ける」体験として進めています。',
    '12個を3つに分ける。量で見ると割り算は簡単です。',
    '着実に数の感覚が育っています。',
    '今日も一緒にできましたね。着実に力がついています。',
    '割り算フェーズ、順調に進んでいます。',
  ],
};

export function getExtendedDailyMessage(day: number, phase: ExtendedPhase): string {
  const card = extendedCardMap.get(day);
  if (card) return card.title;
  const messages = EXTENDED_ENCOURAGEMENT[phase];
  return messages[(day - 1) % messages.length];
}
