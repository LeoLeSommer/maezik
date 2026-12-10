import { mixHex, pickContrastColor } from "@/shared/helpers/themeColor";

export type ThemeMode = "light" | "dark";

export type AmbienceId = "snow" | "stars" | "zine" | "petals";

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

export const CHRISTMAS_NEUTRALS = {
  background: "#0B1712",
  foreground: "#F3F0E6",
  card: "#122019",
  muted: "#17281F",
  mutedForeground: "#9BAAA0",
  border: "#22352B",
  destructive: "#D96A5F",
  shadow: "#000000",
} as const satisfies NeutralColors;

export const SPACE_NEUTRALS = {
  background: "#08080F",
  foreground: "#EEEEF6",
  card: "#101019",
  muted: "#161623",
  mutedForeground: "#9090A6",
  border: "#202031",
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
  mode: ThemeMode;
  labelKey: string;
  taglineKey: string;
  defaultTintId: TintId;
  neutrals: NeutralColors;
  ambience: AmbienceId | null;
};

export const THEMES = [
  {
    id: "basic-light",
    mode: "light",
    labelKey: "theme.modeLight",
    taglineKey: "theme.lightTagline",
    defaultTintId: "sage",
    neutrals: LIGHT_NEUTRALS,
    ambience: null,
  },
  {
    id: "basic-dark",
    mode: "dark",
    labelKey: "theme.modeDark",
    taglineKey: "theme.darkTagline",
    defaultTintId: "sage",
    neutrals: DARK_NEUTRALS,
    ambience: null,
  },
  {
    id: "christmas",
    mode: "dark",
    labelKey: "theme.christmas",
    taglineKey: "theme.christmasTagline",
    defaultTintId: "amber",
    neutrals: CHRISTMAS_NEUTRALS,
    ambience: "snow",
  },
  {
    id: "space",
    mode: "dark",
    labelKey: "theme.space",
    taglineKey: "theme.spaceTagline",
    defaultTintId: "plum",
    neutrals: SPACE_NEUTRALS,
    ambience: "stars",
  },
  {
    id: "pop-punk",
    mode: "dark",
    labelKey: "theme.popPunk",
    taglineKey: "theme.popPunkTagline",
    defaultTintId: "rose",
    neutrals: POP_PUNK_NEUTRALS,
    ambience: "zine",
  },
  {
    id: "hippie",
    mode: "light",
    labelKey: "theme.hippie",
    taglineKey: "theme.hippieTagline",
    defaultTintId: "amber",
    neutrals: HIPPIE_NEUTRALS,
    ambience: "petals",
  },
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEMES)[number]["id"];

type TintEntry = (typeof TINTS)[number];
export type ThemeEntry = (typeof THEMES)[number];

const TINT_BY_ID = Object.fromEntries(
  TINTS.map((tint) => [tint.id, tint]),
) as Record<TintId, TintEntry>;

const THEME_BY_ID = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme]),
) as Record<ThemeId, ThemeEntry>;

export const DEFAULT_THEME_ID: ThemeId = "basic-light";

export const DEFAULT_TINTS = Object.fromEntries(
  THEMES.map((theme) => [theme.id, theme.defaultTintId]),
) as Record<ThemeId, TintId>;

export function getThemeIdForMode(mode: ThemeMode): ThemeId {
  return mode === "dark" ? "basic-dark" : "basic-light";
}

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
