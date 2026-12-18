import { AQUARELLE_PARAMS, type AquarelleParams } from "./params";
import { toAbsorbance } from "./palette";

export type DropSchedulerState = {
  gap: number;
  nextGap: number;
};

export type Drop = {
  x: number;
  y: number;
  r: number;
  Rm: number;
  sd: number;
  A: number;
  dx: number;
  dy: number;
  ca: [number, number, number];
  cb: [number, number, number];
};

type SchedulerParams = Pick<AquarelleParams, "gmin" | "gmax" | "ts">;
type DropParams = Pick<AquarelleParams, "smin" | "smax" | "thr">;

// Opening burst: 5-8 drops spread across a short window so the page arrives over a
// watercolour-washed background instead of waiting for the regular drop rhythm.
export const INTRO_DROP_MIN = 5;
export const INTRO_DROP_MAX = 8;
export const INTRO_WINDOW_SECONDS = 0.8;

export type IntroDrop = {
  at: number;
  xNorm: number;
  yNorm: number;
};

export function introDropCount(random: () => number = Math.random): number {
  const span = INTRO_DROP_MAX - INTRO_DROP_MIN;

  return Math.min(
    INTRO_DROP_MAX,
    INTRO_DROP_MIN + Math.floor(random() * (span + 1)),
  );
}

export function createIntroDrops(
  aspect: number,
  random: () => number = Math.random,
  windowSeconds: number = INTRO_WINDOW_SECONDS,
): IntroDrop[] {
  const count = introDropCount(random);
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const safeWindow = Math.max(0, windowSeconds);

  return Array.from({ length: count }, (_, index) => ({
    at: (index * safeWindow) / count,
    xNorm: ((index + 0.15 + random() * 0.7) / count) * safeAspect,
    yNorm: 0.12 + random() * 0.76,
  }));
}

export function nextDropGap(
  gmin: number,
  gmax: number,
  random: () => number = Math.random,
): number {
  const span = Math.max(gmax - gmin, 0);

  return gmin + random() * span;
}

export function createDropScheduler(
  random: () => number = Math.random,
  params: Pick<SchedulerParams, "gmin" | "gmax"> = AQUARELLE_PARAMS,
): DropSchedulerState {
  return {
    gap: 0,
    nextGap: nextDropGap(params.gmin, params.gmax, random),
  };
}

export function advanceDropScheduler(
  state: DropSchedulerState,
  dtSeconds: number,
  params: SchedulerParams = AQUARELLE_PARAMS,
  random: () => number = Math.random,
): { state: DropSchedulerState; drop: boolean } {
  const gap = state.gap + Math.max(dtSeconds, 0) * params.ts;

  if (gap > state.nextGap) {
    return {
      state: {
        gap: 0,
        nextGap: nextDropGap(params.gmin, params.gmax, random),
      },
      drop: true,
    };
  }

  return { state: { gap, nextGap: state.nextGap }, drop: false };
}

function pickPigment(
  pigments: readonly string[],
  random: () => number,
): [number, number, number] {
  if (pigments.length === 0) {
    return [0, 0, 0];
  }

  const index = Math.min(
    Math.floor(random() * pigments.length),
    pigments.length - 1,
  );

  return toAbsorbance(pigments[Math.max(0, index)]);
}

export function createDrop(
  xNorm: number,
  yNorm: number,
  height: number,
  pigments: readonly string[],
  params: DropParams = AQUARELLE_PARAMS,
  random: () => number = Math.random,
): Drop {
  const radiusNorm =
    params.smin + random() * Math.max(params.smax - params.smin, 0);
  const r0 = Math.max(0.02, radiusNorm * 0.07);
  const angle = random() * Math.PI * 2;

  return {
    x: xNorm * height,
    y: yNorm * height,
    r: r0 * height,
    Rm: radiusNorm * height * 1.4,
    sd: random() * 10,
    A: params.thr * (radiusNorm / r0) ** 2 * 1.4,
    dx: Math.cos(angle) * r0 * height * 2.4,
    dy: Math.sin(angle) * r0 * height * 2.4,
    ca: pickPigment(pigments, random),
    cb: pickPigment(pigments, random),
  };
}
