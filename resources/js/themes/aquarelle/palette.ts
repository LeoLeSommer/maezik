import { hexToHue, hexToRgb, mixHex } from "@/themes/themeColor";
import type { ThemeColors, ThemeMode } from "@/themes/themeTypes";

export const COMPANION_WASHES = [
  "#F5A54A",
  "#6FD7B9",
  "#EF8FB4",
  "#8FA1D1",
] as const;

export const COMPANION_MIX = 0.5;
export const WASH_DARK_MAX_OPACITY = 0.55;
export const RAY_DARK_SCALE = 0.35;
export const GRAIN_DARK_SCALE = 0.4;

// Static picker preview: a pre-rendered frame of the watercolour backdrop per mode,
// baked from the scene with the default plum tint.
export const PREVIEW_BACKDROP = {
  light: "/textures/aquarelle-preview-light.webp",
  dark: "/textures/aquarelle-preview-dark.webp",
} as const;

export const PREVIEW_BASE_PRIMARY = {
  light: "#7D6399",
  dark: "#B49BD0",
} as const;

export const GLASS = {
  light: {
    surface: "rgba(255, 255, 255, 0.55)",
    edge: "rgba(255, 255, 255, 0.8)",
    shadow:
      "0 12px 40px rgba(90, 70, 130, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
  },
  dark: {
    surface: "rgba(30, 28, 36, 0.72)",
    edge: "rgba(255, 255, 255, 0.14)",
    shadow:
      "0 12px 40px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  },
} as const;

export type WashPalette = {
  paper: string;
  pigments: string[];
  dark: boolean;
  washOpacity: number;
  rayScale: number;
  grainScale: number;
};

export function derivePigments(colors: ThemeColors): string[] {
  return [
    colors.primary,
    ...COMPANION_WASHES.map((companion) =>
      mixHex(colors.primary, companion, COMPANION_MIX),
    ),
  ];
}

export function deriveWashPalette(
  colors: ThemeColors,
  mode: ThemeMode,
): WashPalette {
  const dark = mode === "dark";

  return {
    paper: colors.background,
    pigments: derivePigments(colors),
    dark,
    washOpacity: WASH_DARK_MAX_OPACITY,
    rayScale: dark ? RAY_DARK_SCALE : 1,
    grainScale: dark ? GRAIN_DARK_SCALE : 1,
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.min(1, Math.max(0, alpha));

  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

export function toUnitRgb(hex: string): [number, number, number] {
  const { r, g, b } = hexToRgb(hex);

  return [r / 255, g / 255, b / 255];
}

// The shader stores pigment as subtractive absorbance (1 - colour).
export function toAbsorbance(hex: string): [number, number, number] {
  const [r, g, b] = toUnitRgb(hex);

  return [1 - r, 1 - g, 1 - b];
}

export function previewTintFilter(
  colors: ThemeColors,
  mode: ThemeMode,
): string | undefined {
  const raw =
    (hexToHue(colors.primary) - hexToHue(PREVIEW_BASE_PRIMARY[mode]) + 540) %
    360;
  const rotation = Math.round(raw - 180);

  return rotation === 0 ? undefined : `hue-rotate(${rotation}deg)`;
}

export function washBackdrop(colors: ThemeColors, mode: ThemeMode): string {
  const { pigments, dark } = deriveWashPalette(colors, mode);
  const primaryOpacity = dark ? 0.4 : 0.5;
  const companionOpacity = dark ? 0.35 : 0.42;

  return [
    `radial-gradient(56% 52% at 16% 18%, ${hexToRgba(pigments[0], primaryOpacity)}, transparent 68%)`,
    `radial-gradient(48% 46% at 78% 30%, ${hexToRgba(pigments[1], companionOpacity)}, transparent 70%)`,
    `radial-gradient(52% 50% at 58% 84%, ${hexToRgba(pigments[2], companionOpacity)}, transparent 72%)`,
  ].join(", ");
}
