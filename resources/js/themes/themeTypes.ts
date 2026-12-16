import type { ThemeId, TintId } from "@/themes/themeTokens";

export type ThemeMode = "light" | "dark";

export type ThemeTintPreference = Partial<Record<ThemeId, TintId>>;

export type ThemeTintHuePreference = Partial<Record<ThemeId, number>>;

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
