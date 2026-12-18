export type BeachParams = {
  period: number;
  rise: number;
  amp: number;
  shore: number;
  obl: number;
  edge: number;
  foam: number;
  clouds: number;
  depth: number;
  vScale: number;
  vOpacity: number;
  vWidth: number;
  vStretch: number;
  vSpeed: number;
  warp: number;
  wet: number;
  grain: number;
  speed: number;
  staticTime: number;
};

// Approved mockup defaults; the backdrop is passive and has no settings panel.
export const BEACH_PARAMS: BeachParams = {
  period: 6,
  rise: 0.35,
  amp: 0.14,
  shore: 0.2,
  obl: 0.5,
  edge: 1,
  foam: 1,
  clouds: 1,
  depth: 0.17,
  vScale: 5.5,
  vOpacity: 0.85,
  vWidth: 0.07,
  vStretch: 3.5,
  vSpeed: 0.6,
  warp: 0.6,
  wet: 1,
  grain: 0.015,
  speed: 1,
  staticTime: 2.1,
};
