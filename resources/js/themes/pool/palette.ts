import { hexToRgb } from "@/themes/themeColor";
import type { NeutralColors, ThemeMode } from "@/themes/themeTypes";

export type PoolPalette = {
  primary: string;
  neutrals: NeutralColors;
};

export type PoolSceneColors = {
  water: string;
  deep: string;
  light: string;
  tile: string;
};

export const POOL_LIGHT = {
  primary: "#0E8496",
  neutrals: {
    background: "#DFF6F4",
    foreground: "#0A3540",
    card: "#F5FFFD",
    muted: "#C7EBE8",
    mutedForeground: "#37666F",
    border: "#9FD7D6",
    destructive: "#B4544B",
    shadow: "#08333D",
  },
} as const satisfies PoolPalette;

export const POOL_DARK = {
  primary: "#4FD3E1",
  neutrals: {
    background: "#06202B",
    foreground: "#E6FBFC",
    card: "#0C2E3B",
    muted: "#133B48",
    mutedForeground: "#9BC8D0",
    border: "#1E5563",
    destructive: "#E68E84",
    shadow: "#000000",
  },
} as const satisfies PoolPalette;

// Six card accents per mode, matching the [data-accent] blocks in theme.css.
export const POOL_ACCENTS = {
  light: ["#16B3C4", "#3E8FD8", "#4EC6A3", "#F2B65A", "#F08BA0", "#227C8E"],
  dark: ["#3FD3E1", "#6FA8F2", "#6ADBB6", "#F4C470", "#F2A2B5", "#4FA5B8"],
} as const satisfies Record<ThemeMode, readonly string[]>;

export const POOL_SCENE_COLORS = {
  light: {
    water: "#2EBFCC",
    deep: "#0C869B",
    light: "#F2FFFD",
    tile: "#0A6E80",
  },
  dark: {
    water: "#0E6678",
    deep: "#03141C",
    light: "#D6FFFB",
    tile: "#042A36",
  },
} as const satisfies Record<ThemeMode, PoolSceneColors>;

// Static picker preview: pre-rendered light/dark frames baked from the caustic
// scene at the reduced-motion frame.
export const POOL_PREVIEW_BACKDROP = {
  light: "/textures/pool-preview-light.webp",
  dark: "/textures/pool-preview-dark.webp",
} as const satisfies Record<ThemeMode, string>;

export const POOL_PREVIEW_CARD = {
  light: {
    surface: "#F5FFFD",
    boxShadow:
      "0 10px 24px rgba(8, 51, 61, 0.16), 0 0 0 1px rgba(159, 215, 214, 0.85)",
  },
  dark: {
    surface: "#0C2E3B",
    boxShadow:
      "0 10px 24px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(30, 85, 99, 0.9)",
  },
} as const satisfies Record<ThemeMode, { surface: string; boxShadow: string }>;

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Static picker preview and WebGL fallback: sunlit turquoise or deep midnight water.
export function poolPreviewBackdrop(mode: ThemeMode): string {
  if (mode === "dark") {
    return [
      `radial-gradient(58% 52% at 22% 18%, ${rgba(POOL_SCENE_COLORS.dark.light, 0.3)}, transparent 66%)`,
      `radial-gradient(52% 48% at 80% 26%, ${rgba(POOL_DARK.primary, 0.55)}, transparent 68%)`,
      `radial-gradient(62% 56% at 52% 92%, ${rgba(POOL_SCENE_COLORS.dark.deep, 0.9)}, transparent 74%)`,
      "linear-gradient(160deg, #0C2E3B, #06202B 58%, #03141C)",
    ].join(", ");
  }

  return [
    "radial-gradient(56% 50% at 18% 16%, rgba(255, 255, 255, 0.86), transparent 64%)",
    `radial-gradient(50% 46% at 82% 24%, ${rgba(POOL_SCENE_COLORS.light.light, 0.75)}, transparent 68%)`,
    `radial-gradient(60% 54% at 56% 90%, ${rgba(POOL_SCENE_COLORS.light.deep, 0.62)}, transparent 72%)`,
    "linear-gradient(160deg, #DFF6F4, #9FE3E4 52%, #2EBFCC)",
  ].join(", ");
}

export function toUnitRgb(hex: string): [number, number, number] {
  const { r, g, b } = hexToRgb(hex);

  return [r / 255, g / 255, b / 255];
}
