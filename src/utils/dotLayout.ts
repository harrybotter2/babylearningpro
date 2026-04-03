export interface DotPosition {
  x: number;
  y: number;
  radius: number;
}

const BASE_RADIUS = 24;
const MIN_RADIUS = 2;
const MAX_ATTEMPTS = 300;

/**
 * 指定した数のドットをキャンバス内にランダム配置する。
 * ドット同士は重ならず、毎回異なる配置を生成する。
 * 数が多い場合はドットサイズを自動縮小して全て配置する。
 */
export function generateDotLayout(count: number, canvasWidth: number, canvasHeight: number): DotPosition[] {
  if (count <= 0 || canvasWidth <= 0 || canvasHeight <= 0) return [];

  const radius = calcRadius(count, canvasWidth, canvasHeight);
  return generateWithRadius(count, canvasWidth, canvasHeight, radius);
}

function calcRadius(count: number, canvasWidth: number, canvasHeight: number): number {
  const area = canvasWidth * canvasHeight;
  const dotArea = area / (count * 4);
  const r = Math.sqrt(dotArea / Math.PI);
  return Math.max(MIN_RADIUS, Math.min(BASE_RADIUS, r));
}

function generateWithRadius(count: number, canvasWidth: number, canvasHeight: number, radius: number): DotPosition[] {
  const dots: DotPosition[] = [];
  let failCount = 0;

  while (dots.length < count && failCount < MAX_ATTEMPTS) {
    const x = radius + Math.random() * Math.max(0, canvasWidth - radius * 2);
    const y = radius + Math.random() * Math.max(0, canvasHeight - radius * 2);
    const candidate: DotPosition = { x, y, radius };

    if (isPositionValid(candidate, dots)) {
      dots.push(candidate);
      failCount = 0;
    } else {
      failCount++;
    }
  }

  // まだ足りなければ radius を縮小して再帰的にリトライ
  if (dots.length < count && radius > MIN_RADIUS) {
    return generateWithRadius(count, canvasWidth, canvasHeight, Math.max(MIN_RADIUS, radius * 0.6));
  }

  return dots;
}

function isPositionValid(candidate: DotPosition, existing: DotPosition[]): boolean {
  return existing.every((dot) => {
    const dx = candidate.x - dot.x;
    const dy = candidate.y - dot.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const minDistance = (candidate.radius + dot.radius) * 1.1;
    return distance >= minDistance;
  });
}
