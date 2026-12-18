import {
  canvasPixelSize,
  clampDevicePixelRatio,
  COMPACT_MAX_STEPS_PER_FRAME,
  COMPACT_SIMULATION_HEIGHT,
  MAX_DEVICE_PIXEL_RATIO,
  MAX_SIMULATION_WIDTH,
  MAX_STEPS_PER_FRAME,
  maxStepsPerFrame,
  SIMULATION_HEIGHT,
  simulationSize,
} from "@/themes/aquarelle/simulation";

describe("aquarelle simulation size", () => {
  it("clamps the simulation width against the aspect and max width", () => {
    expect(SIMULATION_HEIGHT).toBe(360);
    expect(simulationSize(16 / 9, false)).toEqual({ width: 640, height: 360 });
    expect(simulationSize(9 / 16, false)).toEqual({ width: 203, height: 360 });
    expect(simulationSize(4, false)).toEqual({
      width: MAX_SIMULATION_WIDTH,
      height: SIMULATION_HEIGHT,
    });
  });

  it("uses the compact height and the same width clamp", () => {
    expect(COMPACT_SIMULATION_HEIGHT).toBe(180);
    expect(simulationSize(16 / 9, true)).toEqual({ width: 320, height: 180 });
    expect(simulationSize(4, true)).toEqual({ width: 720, height: 180 });
    expect(simulationSize(10, true)).toEqual({
      width: MAX_SIMULATION_WIDTH,
      height: COMPACT_SIMULATION_HEIGHT,
    });
  });

  it("falls back to a square aspect when the container is not measured", () => {
    expect(simulationSize(0, false)).toEqual({ width: 360, height: 360 });
    expect(simulationSize(Number.NaN, true)).toEqual({
      width: 180,
      height: 180,
    });
  });

  it("caps the device pixel ratio at 1.5 for the canvas", () => {
    expect(MAX_DEVICE_PIXEL_RATIO).toBe(1.5);
    expect(clampDevicePixelRatio(2)).toBe(1.5);
    expect(clampDevicePixelRatio(1.25)).toBe(1.25);
    expect(clampDevicePixelRatio(0)).toBe(1);
    expect(clampDevicePixelRatio(undefined)).toBe(1);
    expect(canvasPixelSize(390, 844, 2)).toEqual({ width: 585, height: 1266 });
    expect(canvasPixelSize(390, 844, 1)).toEqual({ width: 390, height: 844 });
  });

  it("caps the simulation steps per frame", () => {
    expect(maxStepsPerFrame(false)).toBe(MAX_STEPS_PER_FRAME);
    expect(maxStepsPerFrame(true)).toBe(COMPACT_MAX_STEPS_PER_FRAME);
    expect(MAX_STEPS_PER_FRAME).toBe(80);
    expect(COMPACT_MAX_STEPS_PER_FRAME).toBe(40);
  });
});
