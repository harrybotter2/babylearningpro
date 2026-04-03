import { isExtendedDay, getExtendedCurriculumDay } from '../data/extendedCurriculum';

export type CourseId = '0-6M' | '6-18M' | '18-36M';

export type DotShape = 'circle' | 'star' | 'square' | 'triangle';

export interface LessonCard {
  type: 'dots' | 'equation' | 'comparison';
  count: number;
  flashSpeedMs: number;
  // ドッツ表示制御（Pro版）
  dotColor?: string;
  dotShape?: DotShape;
  // 等式カード用（type === 'equation'）
  operandA?: number;
  operandB?: number;
  operator?: '+' | '-' | '×' | '÷';
  result?: number;
  // 掛け算グループ表示用
  groupSize?: number;
  groupCount?: number;
  // 大小比較用（type === 'comparison'）
  compareLeft?: number;
  compareRight?: number;
}

const FLASH_SPEED: Record<CourseId, number> = {
  '0-6M': 1500,
  '6-18M': 1000,
  '18-36M': 700,
};

const DOTS_PER_SESSION = 10;
const EQUATIONS_PER_SESSION_PHASE2 = 3;
const EQUATIONS_PER_SESSION_PHASE4 = 5;
const DOTS_PER_SESSION_PHASE4 = 8;

interface BuildLessonOptions {
  courseId: CourseId;
  dayNumber: number;
}

/**
 * 指定した日のレッスンカード一覧を生成する。
 * - Phase 1 (Day 1-50): 10枚のドットカードのみ
 * - Phase 2 (Day 51-100): 10枚ドット + 3等式
 * - Phase 3 (Day 101-140): 10枚ドット + 3等式（多様表象）
 * - Phase 4 (Day 141-178): 8枚ドット + 5等式
 * - Phase 5 (Day 179-208): 6枚ドット + 4掛け算 [Pro]
 * - Phase 6 (Day 209-238): 6枚ドット + 4割り算 [Pro]
 * (分数は対象年齢0-3歳では科学的根拠不十分のため除外)
 */
export function buildLessonCards({ courseId, dayNumber }: BuildLessonOptions): LessonCard[] {
  const flashSpeedMs = FLASH_SPEED[courseId];
  const cards: LessonCard[] = [];

  // 拡張カリキュラム（Pro版: Day 179+）
  if (isExtendedDay(dayNumber)) {
    const extDay = getExtendedCurriculumDay(dayNumber);
    if (extDay) {
      const dotCards = generateDotCards(extDay.dotsPerSession, dayNumber, flashSpeedMs);
      cards.push(...dotCards);

      switch (extDay.phase) {
        case 'multiplication':
          cards.push(...generateMultiplicationCards(extDay.equationsPerSession, dayNumber, flashSpeedMs));
          break;
        case 'division':
          cards.push(...generateDivisionCards(extDay.equationsPerSession, dayNumber, flashSpeedMs));
          break;
      }
      return cards;
    }
  }

  const dotsCount = dayNumber >= 141 ? DOTS_PER_SESSION_PHASE4 : DOTS_PER_SESSION;
  const dotCards = generateDotCards(dotsCount, dayNumber, flashSpeedMs);
  cards.push(...dotCards);

  if (dayNumber >= 51) {
    const eqCount = dayNumber >= 141 ? EQUATIONS_PER_SESSION_PHASE4 : EQUATIONS_PER_SESSION_PHASE2;
    const eqCards = generateEquationCards(eqCount, dayNumber, flashSpeedMs);
    cards.push(...eqCards);
  }

  return cards;
}

// --- Pro版: フェーズ別ドット色・形 ---

const PHASE_DOT_COLORS: Record<string, string[]> = {
  recognition: ['#E53935'],                                        // 赤のみ
  equation:    ['#E53935', '#1565C0'],                             // 赤・青
  abstraction: ['#E53935', '#1565C0', '#2E7D32', '#FF8F00'],      // 赤・青・緑・橙
  deepening:   ['#E53935', '#1565C0', '#2E7D32', '#FF8F00', '#7B1FA2'], // +紫
  multiplication: ['#00838F', '#00695C'],
  division:    ['#558B2F', '#33691E'],
};

const PHASE_DOT_SHAPES: Record<string, DotShape[]> = {
  recognition: ['circle'],
  equation:    ['circle'],
  abstraction: ['circle', 'star', 'square', 'triangle'],   // 抽象化: 多様な形
  deepening:   ['circle', 'star', 'square', 'triangle'],
  multiplication: ['circle', 'star'],
  division:    ['circle', 'square'],
};

function getDotColorForDay(dayNumber: number): string {
  const phase = getPhaseKey(dayNumber);
  const colors = PHASE_DOT_COLORS[phase] ?? ['#E53935'];
  return colors[dayNumber % colors.length];
}

function getDotShapeForDay(dayNumber: number): DotShape {
  const phase = getPhaseKey(dayNumber);
  const shapes = PHASE_DOT_SHAPES[phase] ?? ['circle'];
  return shapes[dayNumber % shapes.length];
}

function getPhaseKey(dayNumber: number): string {
  if (dayNumber <= 50) return 'recognition';
  if (dayNumber <= 100) return 'equation';
  if (dayNumber <= 140) return 'abstraction';
  if (dayNumber <= 178) return 'deepening';
  if (dayNumber <= 208) return 'multiplication';
  return 'division';
}

function generateDotCards(count: number, dayNumber: number, flashSpeedMs: number): LessonCard[] {
  const numbers = pickUniqueNumbers(count, dayNumber);
  return numbers.map((n) => ({
    type: 'dots' as const,
    count: n,
    flashSpeedMs,
  }));
}

function generateEquationCards(count: number, dayNumber: number, flashSpeedMs: number): LessonCard[] {
  const cards: LessonCard[] = [];
  for (let i = 0; i < count; i++) {
    const operator: '+' | '-' = Math.random() < 0.7 ? '+' : '-';
    const maxNum = Math.min(50, 10 + Math.floor(dayNumber / 10));
    let a = Math.floor(Math.random() * maxNum) + 2; // 最低2（引き算でresult>=1を保証）
    if (a > maxNum) a = maxNum;
    const b = operator === '+' ? Math.floor(Math.random() * (maxNum - a)) + 1 : Math.floor(Math.random() * (a - 1)) + 1; // 引き算: b < a
    const result = operator === '+' ? a + b : a - b;
    cards.push({
      type: 'equation',
      count: result,
      flashSpeedMs,
      operandA: a,
      operandB: b,
      operator,
      result,
    });
  }
  return cards;
}

/**
 * 連続して同じ数が出ないようにシャッフルした数列を生成する。
 * dayNumber をシードとして使い、日ごとに異なる数列を生成する。
 */
function pickUniqueNumbers(count: number, dayNumber: number): number[] {
  // Weber則: 比率1:2から始まり段階的に難しくなる数列を用意
  const pool = buildNumberPool(dayNumber);
  const shuffled = seededShuffle(pool, dayNumber + Date.now());

  const result: number[] = [];
  for (const n of shuffled) {
    if (result.length >= count) break;
    if (result.length === 0 || result[result.length - 1] !== n) {
      result.push(n);
    }
  }

  // 足りない場合は補完
  while (result.length < count) {
    const candidate = Math.floor(Math.random() * 100) + 1;
    if (result[result.length - 1] !== candidate) {
      result.push(candidate);
    }
  }

  return result;
}

/**
 * dayNumber に応じた難易度の数プールを生成する。
 * 比率依存設計: 初期は大きな比率（1:2）、後半は小さな比率（5:6）
 */
function buildNumberPool(dayNumber: number): number[] {
  if (dayNumber <= 20) {
    // Phase 1 初期: 大きな比率（1:2）のペア — 比較しやすい
    return [2, 4, 6, 8, 10, 20, 40, 60, 80, 100, 3, 6, 9, 12, 15, 30, 45, 60, 75, 90];
  } else if (dayNumber <= 50) {
    // Phase 1 後半: 中程度の比率（3:4）
    return Array.from({ length: 50 }, (_, i) => (i + 1) * 2);
  } else {
    // Phase 2以降: より細かい比率（5:6）、全域から
    return Array.from({ length: 100 }, (_, i) => i + 1);
  }
}

// --- Pro版: 掛け算・割り算・分数カード生成 ---

function generateMultiplicationCards(count: number, dayNumber: number, flashSpeedMs: number): LessonCard[] {
  const cards: LessonCard[] = [];
  for (let i = 0; i < count; i++) {
    const a = Math.floor(Math.random() * 9) + 2; // 2-10 (group size)
    const b = Math.floor(Math.random() * 5) + 2; // 2-6 (group count)
    const result = a * b;
    cards.push({
      type: 'equation',
      count: result,
      flashSpeedMs,
      operandA: a,
      operandB: b,
      operator: '×',
      result,
      groupSize: a,
      groupCount: b,
    });
  }
  return cards;
}

function generateDivisionCards(count: number, dayNumber: number, flashSpeedMs: number): LessonCard[] {
  const cards: LessonCard[] = [];
  for (let i = 0; i < count; i++) {
    const b = Math.floor(Math.random() * 8) + 2; // 2-9 (divisor)
    const result = Math.floor(Math.random() * 9) + 2; // 2-10 (quotient)
    const a = b * result; // dividend (always evenly divisible)
    cards.push({
      type: 'equation',
      count: result,
      flashSpeedMs,
      operandA: a,
      operandB: b,
      operator: '÷',
      result,
    });
  }
  return cards;
}

// --- Pro版: 大小比較カード ---

function generateComparisonCards(count: number, dayNumber: number, flashSpeedMs: number): LessonCard[] {
  const cards: LessonCard[] = [];
  for (let i = 0; i < count; i++) {
    // Weber 則に基づいた比率設計
    const base = Math.floor(Math.random() * 30) + 10; // 10-39
    const ratio = dayNumber >= 160 ? 0.85 : dayNumber >= 140 ? 0.75 : 0.67; // 難易度上昇
    const other = Math.round(base * ratio);
    const left = Math.random() < 0.5 ? base : other;
    const right = left === base ? other : base;
    cards.push({
      type: 'comparison',
      count: Math.max(left, right),
      flashSpeedMs: flashSpeedMs + 500, // 比較は少し長め
      compareLeft: left,
      compareRight: right,
    });
  }
  return cards;
}

function seededShuffle(arr: number[], seed: number): number[] {
  const copy = [...arr];
  let s = seed % 2147483647;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
