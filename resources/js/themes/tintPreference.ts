import type {
  ThemeTintHuePreference,
  ThemeTintPreference,
} from "@/themes/themeTypes";
import {
  DEFAULT_TINTS,
  getTheme,
  isTintHue,
  type ThemeId,
  type TintableThemeId,
  type TintId,
} from "@/themes/themeTokens";

export type TintPreferenceSettings = {
  tints: ThemeTintPreference;
  tintHues: ThemeTintHuePreference;
};

export function applyTintPreset(
  settings: TintPreferenceSettings,
  themeId: ThemeId,
  tintId: TintId,
): TintPreferenceSettings {
  if (!getTheme(themeId).tint) {
    return settings;
  }

  const tintHues = { ...settings.tintHues };
  delete tintHues[themeId];

  return {
    tints: { ...settings.tints, [themeId]: tintId },
    tintHues,
  };
}

export function applyTintHue(
  settings: TintPreferenceSettings,
  themeId: ThemeId,
  hue: number,
): TintPreferenceSettings {
  if (!getTheme(themeId).tint || !isTintHue(hue)) {
    return settings;
  }

  const tints = { ...settings.tints };
  delete tints[themeId];

  return {
    tints,
    tintHues: { ...settings.tintHues, [themeId]: hue },
  };
}

export function applyDefaultTint(
  settings: TintPreferenceSettings,
  themeId: ThemeId,
): TintPreferenceSettings {
  const defaultTint = DEFAULT_TINTS[themeId as TintableThemeId];

  if (
    !defaultTint ||
    settings.tints[themeId] !== undefined ||
    settings.tintHues[themeId] !== undefined
  ) {
    return settings;
  }

  return {
    tints: { ...settings.tints, [themeId]: defaultTint },
    tintHues: settings.tintHues,
  };
}
