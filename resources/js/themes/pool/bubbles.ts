export type PoolBubble = {
  left: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
};

export const CARD_BUBBLE_COUNT = 7;
export const PROFILE_BUBBLE_COUNT = 5;
export const PREVIEW_BUBBLE_COUNT = 5;

export const BUBBLE_SIZE_MIN = 6;
export const BUBBLE_SIZE_MAX = 17;
export const BUBBLE_OPACITY_MIN = 0.68;
export const BUBBLE_OPACITY_MAX = 0.86;
export const BUBBLE_DURATION_MIN = 13;
export const BUBBLE_DURATION_MAX = 21;
export const BUBBLE_DRIFT_MIN = 5;
export const BUBBLE_DRIFT_MAX = 11;

const LEFT_MIN = 8;
const LEFT_MAX = 88;

function nextRandom(seed: number): () => number {
  let state = (Math.imul(seed + 1, 1664525) + 1013904223) >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

    return state / 4294967296;
  };
}

function between(random: () => number, min: number, max: number): number {
  return min + random() * (max - min);
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function rotate<T>(items: T[], by: number): T[] {
  const shift = ((by % items.length) + items.length) % items.length;

  return [...items.slice(shift), ...items.slice(0, shift)];
}

// Deterministic per seed so cards vary by accent index while SSR stays stable.
export function createBubbles(count: number, seed = 0): PoolBubble[] {
  const random = nextRandom(seed + count * 31);
  const bubbles: PoolBubble[] = [];

  for (let index = 0; index < count; index += 1) {
    const duration = roundTenth(
      between(random, BUBBLE_DURATION_MIN, BUBBLE_DURATION_MAX),
    );
    const sign = random() < 0.5 ? -1 : 1;

    bubbles.push({
      left: roundTenth(between(random, LEFT_MIN, LEFT_MAX)),
      size: Math.round(between(random, BUBBLE_SIZE_MIN, BUBBLE_SIZE_MAX)),
      opacity:
        Math.round(
          between(random, BUBBLE_OPACITY_MIN, BUBBLE_OPACITY_MAX) * 100,
        ) / 100,
      duration,
      delay: -Math.max(0.5, roundTenth(between(random, 0.5, duration))),
      drift:
        sign * roundTenth(between(random, BUBBLE_DRIFT_MIN, BUBBLE_DRIFT_MAX)),
    });
  }

  return rotate(bubbles, seed);
}
