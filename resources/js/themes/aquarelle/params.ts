export type AquarelleParams = {
  ts: number;
  speed: number;
  smin: number;
  smax: number;
  thr: number;
  fib: number;
  fl: number;
  het: number;
  ani: number;
  mob: number;
  min: number;
  op: number;
  soft: number;
  evap: number;
  fadeT: number;
  int: number;
  grain: number;
  ray: number;
  rayd: number;
  gmin: number;
  gmax: number;
};

// Approved mockup parameter table; the backdrop has no settings panel.
export const AQUARELLE_PARAMS: AquarelleParams = {
  ts: 3,
  speed: 27,
  smin: 0.58,
  smax: 1,
  thr: 0.105,
  fib: 1,
  fl: 0,
  het: 0.85,
  ani: 0.85,
  mob: 0.5,
  min: 0.3,
  op: 1,
  soft: 0.35,
  evap: 0.0014,
  fadeT: 9.3,
  int: 0.3,
  grain: 0.25,
  ray: 0.95,
  rayd: 1.35,
  gmin: 0.4,
  gmax: 7.9,
};
