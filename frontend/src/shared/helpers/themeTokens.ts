import {
  mixHex,
  pickContrastColor,
  toRgbTriplet,
} from "@/shared/helpers/themeColor";

export type ThemeMode = "light" | "dark";

export type NeutralColors = {
  background: string;
  foreground: string;
  card: string;
  muted: string;
  mutedForeground: string;
  border: string;
  destructive: string;
  shadow: string;
};

export type ThemeColors = NeutralColors & {
  popover: string;
  popoverForeground: string;
  surface: string;
  surfaceForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  input: string;
  ring: string;
};

type TintDefinition = {
  id: string;
  labelKey: string;
  light: string;
  dark: string;
};

export const TINTS = [
  {
    id: "sage",
    labelKey: "theme.tintSage",
    light: "#5B7F6B",
    dark: "#8FB49C",
  },
  {
    id: "ocean",
    labelKey: "theme.tintOcean",
    light: "#4C7D9E",
    dark: "#7FB3D1",
  },
  {
    id: "plum",
    labelKey: "theme.tintPlum",
    light: "#7D6399",
    dark: "#B49BD0",
  },
  {
    id: "terracotta",
    labelKey: "theme.tintTerracotta",
    light: "#B0674A",
    dark: "#D89B7E",
  },
  {
    id: "amber",
    labelKey: "theme.tintAmber",
    light: "#A8822F",
    dark: "#D9B45E",
  },
  {
    id: "rose",
    labelKey: "theme.tintRose",
    light: "#A95C74",
    dark: "#D397AA",
  },
] as const satisfies readonly TintDefinition[];

export type TintId = (typeof TINTS)[number]["id"];

export const LIGHT_NEUTRALS = {
  background: "#F7F6F2",
  foreground: "#242A2E",
  card: "#FFFFFF",
  muted: "#EFEFEA",
  mutedForeground: "#6B716D",
  border: "#E1E2DC",
  destructive: "#A9564E",
  shadow: "#242A2E",
} as const satisfies NeutralColors;

export const DARK_NEUTRALS = {
  background: "#14191B",
  foreground: "#F2F1EB",
  card: "#1C2225",
  muted: "#252C2F",
  mutedForeground: "#9AA39E",
  border: "#2E3639",
  destructive: "#C9796F",
  shadow: "#000000",
} as const satisfies NeutralColors;

type ThemeDefinition = {
  id: string;
  mode: ThemeMode;
  labelKey: string;
  defaultTintId: TintId;
  neutrals: NeutralColors;
};

export const THEMES = [
  {
    id: "basic-light",
    mode: "light",
    labelKey: "theme.modeLight",
    defaultTintId: "sage",
    neutrals: LIGHT_NEUTRALS,
  },
  {
    id: "basic-dark",
    mode: "dark",
    labelKey: "theme.modeDark",
    defaultTintId: "sage",
    neutrals: DARK_NEUTRALS,
  },
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEMES)[number]["id"];

export type ThemePreference = {
  themeId: ThemeId;
  tintId: TintId;
};

type TintEntry = (typeof TINTS)[number];
type ThemeEntry = (typeof THEMES)[number];

const TINT_BY_ID = Object.fromEntries(
  TINTS.map((tint) => [tint.id, tint]),
) as Record<TintId, TintEntry>;

const THEME_BY_ID = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
) as Record<ThemeId, ThemeEntry>;

export const DEFAULT_THEME_PREFERENCE: ThemePreference = {
  themeId: "basic-light",
  tintId: "sage",
};

export function getTheme(themeId: ThemeId): ThemeEntry {
  return THEME_BY_ID[themeId];
}

export function getTint(tintId: TintId): TintEntry {
  return TINT_BY_ID[tintId];
}

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function isTintId(value: unknown): value is TintId {
  return TINTS.some((tint) => tint.id === value);
}

export function resolveThemeColors(
  themeId: ThemeId,
  tintId: TintId,
): ThemeColors {
  const theme = getTheme(themeId);
  const tint = getTint(tintId);
  const primary = tint[theme.mode];
  const isDark = theme.mode === "dark";
  const secondary = mixHex(
    theme.neutrals.background,
    primary,
    isDark ? 0.12 : 0.1,
  );
  const secondaryForeground = mixHex(
    theme.neutrals.foreground,
    primary,
    isDark ? 0.28 : 0.3,
  );

  return {
    ...theme.neutrals,
    popover: theme.neutrals.card,
    popoverForeground: theme.neutrals.foreground,
    surface: mixHex(theme.neutrals.background, primary, isDark ? 0.2 : 0.14),
    surfaceForeground: mixHex(
      theme.neutrals.foreground,
      primary,
      isDark ? 0.35 : 0.42,
    ),
    primary,
    primaryForeground: pickContrastColor(primary),
    secondary,
    secondaryForeground,
    accent: secondary,
    accentForeground: secondaryForeground,
    input: theme.neutrals.border,
    ring: primary,
  };
}

export function toCssVariables(
  colors: ThemeColors,
): Record<`--${string}`, string> {
  return {
    "--background": toRgbTriplet(colors.background),
    "--foreground": toRgbTriplet(colors.foreground),
    "--card": toRgbTriplet(colors.card),
    "--popover": toRgbTriplet(colors.popover),
    "--popover-foreground": toRgbTriplet(colors.popoverForeground),
    "--surface": toRgbTriplet(colors.surface),
    "--surface-foreground": toRgbTriplet(colors.surfaceForeground),
    "--muted": toRgbTriplet(colors.muted),
    "--muted-foreground": toRgbTriplet(colors.mutedForeground),
    "--primary": toRgbTriplet(colors.primary),
    "--primary-foreground": toRgbTriplet(colors.primaryForeground),
    "--secondary": toRgbTriplet(colors.secondary),
    "--secondary-foreground": toRgbTriplet(colors.secondaryForeground),
    "--accent": toRgbTriplet(colors.accent),
    "--accent-foreground": toRgbTriplet(colors.accentForeground),
    "--border": toRgbTriplet(colors.border),
    "--input": toRgbTriplet(colors.input),
    "--ring": toRgbTriplet(colors.ring),
    "--destructive": toRgbTriplet(colors.destructive),
  };
}
