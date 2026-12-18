import type { ThemeMode } from "@/themes/themeTypes";

export type PoolParams = {
  scale: number;
  warp: number;
  sharp: number;
  glow: Record<ThemeMode, number>;
  soft: number;
  tile: number;
  timeAdvance: number;
  staticTime: number;
};

// Tuned caustic constants; the backdrop is passive and has no settings panel.
export const POOL_PARAMS: PoolParams = {
  scale: 7.2,
  warp: 0.42,
  sharp: 9,
  glow: { light: 0.76, dark: 0.66 },
  soft: 0.3,
  tile: 0.18,
  timeAdvance: 0.62,
  staticTime: 23.4,
};
