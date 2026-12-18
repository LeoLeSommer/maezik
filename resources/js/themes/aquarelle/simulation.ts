export const SIMULATION_HEIGHT = 360;
export const COMPACT_SIMULATION_HEIGHT = 180;
export const MAX_SIMULATION_WIDTH = 1000;
export const MAX_DEVICE_PIXEL_RATIO = 1.5;
export const MAX_STEPS_PER_FRAME = 80;
export const COMPACT_MAX_STEPS_PER_FRAME = 40;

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
