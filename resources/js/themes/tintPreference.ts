import {
  isTintHue,
  isTintId,
  type ThemeEntry,
  type TintId,
} from "@/themes/themeTokens";

export type ResolvedThemeTint = {
  tintId?: TintId;
  hue?: number;
};

export function resolveThemeTint(
  theme: ThemeEntry,
  tint?: TintId,
  tintHue?: number,
): ResolvedThemeTint {
  if (!theme.tint) {
    return {};
  }

  if (isTintHue(tintHue)) {
    return { hue: tintHue };
  }

  return {
    tintId: isTintId(tint) ? tint : theme.tint.defaultTintId,
  };
}
