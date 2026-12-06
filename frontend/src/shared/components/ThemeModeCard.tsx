"use client";

import { useTranslation } from "react-i18next";

import {
  getTheme,
  getThemeIdForMode,
  resolveThemeColors,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type ThemeModeCardProps = {
  mode: ThemeMode;
  tintId: TintId;
  selected: boolean;
  onPress: () => void;
};

export default function ThemeModeCard({
  mode,
  tintId,
  selected,
  onPress,
}: ThemeModeCardProps) {
  const { t } = useTranslation();
  const theme = getTheme(getThemeIdForMode(mode));
  const colors = resolveThemeColors(getThemeIdForMode(mode), tintId);

  return (
    <button
      aria-label={t(theme.labelKey)}
      aria-pressed={selected}
      className={`flex w-[48%] flex-col gap-2.5 rounded-2xl border p-2.5 text-left transition active:scale-[0.98] ${
        selected
          ? "border-ring bg-surface"
          : "border-border bg-background hover:bg-muted"
      }`}
      onClick={onPress}
      type="button"
    >
      <span
        className="flex h-24 flex-col justify-center rounded-xl px-3"
        style={{ backgroundColor: colors.background }}
      >
        <span
          className="rounded-lg p-2.5 shadow-sm"
          style={{ backgroundColor: colors.card }}
        >
          <span className="flex items-center gap-2">
            <span
              className="h-5 w-5 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
            <span className="flex flex-1 flex-col gap-1">
              <span
                className="h-1.5 w-3/4 rounded-full opacity-80"
                style={{ backgroundColor: colors.foreground }}
              />
              <span
                className="h-1.5 w-1/2 rounded-full opacity-60"
                style={{ backgroundColor: colors.mutedForeground }}
              />
            </span>
          </span>
        </span>
        <span
          className="mt-2 text-right text-xs font-semibold"
          style={{ color: colors.foreground }}
        >
          Aa
        </span>
      </span>

      <span className="flex items-center justify-between px-1">
        <span
          className={`text-sm font-semibold ${
            selected ? "text-primary" : "text-foreground"
          }`}
        >
          {t(theme.labelKey)}
        </span>

        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
            selected
              ? "bg-primary text-primary-foreground"
              : "border border-border"
          }`}
        >
          {selected ? "✓" : null}
        </span>
      </span>
    </button>
  );
}
