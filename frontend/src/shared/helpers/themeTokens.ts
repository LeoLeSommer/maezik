import { mixHex, pickContrastColor } from "@/shared/helpers/themeColor";

export type ThemeMode = "light" | "dark";

export type AmbienceId = "zine" | "petals" | "dots" | "stripes" | "cracks";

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

export const POP_PUNK_NEUTRALS = {
  background: "#0E0C13",
  foreground: "#F6F2F4",
  card: "#17141D",
  muted: "#221E2A",
  mutedForeground: "#A49DAE",
  border: "#2E2938",
  destructive: "#FF4D5E",
  shadow: "#000000",
} as const satisfies NeutralColors;

export const HIPPIE_NEUTRALS = {
  background: "#F4EDDA",
  foreground: "#3C3225",
  card: "#FBF5E6",
  muted: "#ECE2C8",
  mutedForeground: "#776750",
  border: "#DFD1B2",
  destructive: "#A9564E",
  shadow: "#3C3225",
} as const satisfies NeutralColors;

type ThemeDefinition = {
  id: string;
  labelKey: string;
  taglineKey: string;
  ambience: AmbienceId | null;
  wallpaper: boolean;
} & (
  | { mode: null; tint: { defaultTintId: TintId }; neutrals: null }
  | { mode: ThemeMode; tint: null; primary: string; neutrals: NeutralColors }
);

export const THEMES = [
  {
    id: "basic",
    mode: null,
    labelKey: "theme.basic",
    taglineKey: "theme.basicTagline",
    tint: { defaultTintId: "sage" },
    neutrals: null,
    ambience: null,
    wallpaper: true,
  },
  {
    id: "dots",
    mode: null,
    labelKey: "theme.dots",
    taglineKey: "theme.dotsTagline",
    tint: { defaultTintId: "ocean" },
    neutrals: null,
    ambience: "dots",
    wallpaper: false,
  },
  {
    id: "stripes",
    mode: null,
    labelKey: "theme.stripes",
    taglineKey: "theme.stripesTagline",
    tint: { defaultTintId: "plum" },
    neutrals: null,
    ambience: "stripes",
    wallpaper: false,
  },
  {
    id: "cracks",
    mode: null,
    labelKey: "theme.cracks",
    taglineKey: "theme.cracksTagline",
    tint: { defaultTintId: "terracotta" },
    neutrals: null,
    ambience: "cracks",
    wallpaper: false,
  },
  {
    id: "pop-punk",
    mode: "dark",
    labelKey: "theme.popPunk",
    taglineKey: "theme.popPunkTagline",
    tint: null,
    primary: "#D397AA",
    neutrals: POP_PUNK_NEUTRALS,
    ambience: "zine",
    wallpaper: false,
  },
  {
    id: "hippie",
    mode: "light",
    labelKey: "theme.hippie",
    taglineKey: "theme.hippieTagline",
    tint: null,
    primary: "#A8822F",
    neutrals: HIPPIE_NEUTRALS,
    ambience: "petals",
    wallpaper: false,
  },
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEMES)[number]["id"];

type TintEntry = (typeof TINTS)[number];
export type ThemeEntry = (typeof THEMES)[number];
type TintableTheme = Extract<ThemeEntry, { tint: { defaultTintId: TintId } }>;

const TINT_BY_ID = Object.fromEntries(
  TINTS.map((tint) => [tint.id, tint]),
) as Record<TintId, TintEntry>;

const THEME_BY_ID = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
) as Record<ThemeId, ThemeEntry>;

const TINTABLE_THEMES = THEMES.filter(
  (theme): theme is TintableTheme => theme.tint !== null,
);

export type TintableThemeId = (typeof TINTABLE_THEMES)[number]["id"];

export const DEFAULT_THEME_ID = "basic" satisfies ThemeId;

export const DEFAULT_MODE = "light" satisfies ThemeMode;

export const DEFAULT_TINTS = Object.fromEntries(
  TINTABLE_THEMES.map((theme) => [theme.id, theme.tint.defaultTintId]),
) as Record<TintableThemeId, TintId>;

export function getTheme(themeId: ThemeId): ThemeEntry {
  return THEME_BY_ID[themeId];
}

export function resolveThemeMode(themeId: ThemeId, mode: ThemeMode): ThemeMode {
  return getTheme(themeId).mode ?? mode;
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
  tintId?: TintId,
  mode: ThemeMode = DEFAULT_MODE,
): ThemeColors {
  const theme = getTheme(themeId);
  const resolvedMode = theme.mode ?? mode;
  const isDark = resolvedMode === "dark";
  const neutrals = theme.neutrals ?? (isDark ? DARK_NEUTRALS : LIGHT_NEUTRALS);
  const primary = theme.tint
    ? getTint(tintId ?? theme.tint.defaultTintId)[resolvedMode]
    : theme.primary;
  const secondary = mixHex(neutrals.background, primary, isDark ? 0.12 : 0.1);
  const secondaryForeground = mixHex(
    neutrals.foreground,
    primary,
    isDark ? 0.28 : 0.3,
  );

  return {
    ...neutrals,
    popover: neutrals.card,
    popoverForeground: neutrals.foreground,
    surface: mixHex(neutrals.background, primary, isDark ? 0.2 : 0.14),
    surfaceForeground: mixHex(
      neutrals.foreground,
      primary,
      isDark ? 0.35 : 0.42,
    ),
    primary,
    primaryForeground: pickContrastColor(primary),
    secondary,
    secondaryForeground,
    accent: secondary,
    accentForeground: secondaryForeground,
    input: neutrals.border,
    ring: primary,
  };
}

export function toCssVariables(
  colors: ThemeColors,
): Record<`--${string}`, string> {
  return {
    "--background": colors.background,
    "--foreground": colors.foreground,
    "--card": colors.card,
    "--card-foreground": colors.foreground,
    "--popover": colors.popover,
    "--popover-foreground": colors.popoverForeground,
    "--primary": colors.primary,
    "--primary-foreground": colors.primaryForeground,
    "--secondary": colors.secondary,
    "--secondary-foreground": colors.secondaryForeground,
    "--muted": colors.muted,
    "--muted-foreground": colors.mutedForeground,
    "--accent": colors.accent,
    "--accent-foreground": colors.accentForeground,
    "--destructive": colors.destructive,
    "--border": colors.border,
    "--input": colors.input,
    "--ring": colors.ring,
    "--surface": colors.surface,
    "--surface-foreground": colors.surfaceForeground,
  };
}
