export const SIMULATION_HEIGHT = 360;
export const COMPACT_SIMULATION_HEIGHT = 180;
export const MAX_SIMULATION_WIDTH = 1000;
export const MAX_DEVICE_PIXEL_RATIO = 1.5;
export const MAX_STEPS_PER_FRAME = 80;
export const COMPACT_MAX_STEPS_PER_FRAME = 40;
// The backdrop updates at 30 fps: half the steps, each with a doubled flow rate, match the
// approved 60 fps mockup while halving simulation, display and backdrop-filter work.
export const MAX_STEPS_PER_SECOND = 2400;
export const COMPACT_MAX_STEPS_PER_SECOND = 1200;
export const ACCUMULATOR_LIMIT = 2;

export type SimulationSize = {
  width: number;
  height: number;
};

export function simulationSize(
  aspect: number,
  compact: boolean,
): SimulationSize {
  const height = compact ? COMPACT_SIMULATION_HEIGHT : SIMULATION_HEIGHT;
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const width = Math.min(Math.round(height * safeAspect), MAX_SIMULATION_WIDTH);

  return { width: Math.max(1, width), height };
}

export function clampDevicePixelRatio(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) {
    return 1;
  }

  return Math.min(value, MAX_DEVICE_PIXEL_RATIO);
}

export function canvasPixelSize(
  width: number,
  height: number,
  pixelRatio: number | undefined,
): SimulationSize {
  const ratio = clampDevicePixelRatio(pixelRatio);

  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export function maxStepsPerFrame(compact: boolean): number {
  return compact ? COMPACT_MAX_STEPS_PER_FRAME : MAX_STEPS_PER_FRAME;
}

export function maxStepsPerSecond(compact: boolean): number {
  return compact ? COMPACT_MAX_STEPS_PER_SECOND : MAX_STEPS_PER_SECOND;
}

export type StepSchedule = {
  steps: number;
  accumulator: number;
};

// Steps are paced by elapsed wall-clock time, so a slow frame runs fewer steps instead of
// spiralling and a high refresh screen does no extra work. Overflow credit is capped at two
// steps so a degraded frame cannot build an unbounded backlog.
export function scheduleSteps(
  accumulator: number,
  elapsedSeconds: number,
  stepsPerSecond: number,
  maxSteps: number,
): StepSchedule {
  const elapsed =
    Number.isFinite(elapsedSeconds) && elapsedSeconds > 0 ? elapsedSeconds : 0;
  const pending = Math.max(0, accumulator) + stepsPerSecond * elapsed;
  const steps = Math.min(
    Math.max(0, Math.floor(maxSteps)),
    Math.floor(pending),
  );

  return {
    steps,
    accumulator: Math.min(Math.max(pending - steps, 0), ACCUMULATOR_LIMIT),
  };
}
