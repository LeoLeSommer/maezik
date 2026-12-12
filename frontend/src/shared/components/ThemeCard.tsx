"use client";

import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import HippieSymbolIcon from "@/shared/components/HippieSymbolIcon";
import PopPunkSymbolIcon from "@/shared/components/PopPunkSymbolIcon";
import { AMBIENCES, tintBackdrop } from "@/shared/helpers/ambience";
import { HIPPIE_SCHEMES } from "@/shared/helpers/hippiePalette";
import { POP_PUNK_SCHEMES } from "@/shared/helpers/popPunkPalette";
import { pickContrastColor } from "@/shared/helpers/themeColor";
import {
  resolveThemeColors,
  type ThemeEntry,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type ThemeCardProps = {
  theme: ThemeEntry;
  tintId?: TintId;
  mode: ThemeMode;
  selected: boolean;
  onPress: () => void;
};

export default function ThemeCard({
  theme,
  tintId,
  mode,
  selected,
  onPress,
}: ThemeCardProps) {
  const { t } = useTranslation();
  const colors = resolveThemeColors(theme.id, tintId, mode);
  const spec = theme.ambience ? AMBIENCES[theme.ambience] : null;
  const CardIcon = spec?.cardIcon ?? null;
  const BadgeIcon = spec?.badgeIcon ?? null;

  return (
    <button
      aria-label={t(theme.labelKey)}
      aria-pressed={selected}
      className={`theme-option flex w-full flex-col gap-2 rounded-2xl border p-2 text-left transition active:scale-[0.98] ${
        selected
          ? "border-ring bg-surface"
          : "border-border bg-background hover:bg-muted"
      }`}
      onClick={onPress}
      type="button"
    >
      <span
        className="relative flex h-28 overflow-hidden rounded-xl px-3"
        style={{
          backgroundColor: colors.background,
          backgroundImage: spec
            ? spec.preview.backdrop(colors)
            : tintBackdrop(colors),
        }}
      >
        {spec?.preview.stripe ? (
          <span
            aria-hidden
            className={spec.preview.stripe.className}
            style={{ backgroundImage: spec.preview.stripe.backgroundImage }}
          />
        ) : null}

        {spec?.preview.texture ? (
          <span
            aria-hidden
            className={spec.preview.texture.className}
            style={{ color: spec.preview.texture.color(colors) }}
          />
        ) : null}

        {spec?.preview.symbols.map((symbol) =>
          symbol.family === "popPunk" ? (
            <PopPunkSymbolIcon
              aria-hidden
              className={symbol.className}
              key={`${symbol.family}-${symbol.kind}-${symbol.className}`}
              kind={symbol.kind}
              palette={POP_PUNK_SCHEMES[symbol.scheme]}
            />
          ) : (
            <HippieSymbolIcon
              aria-hidden
              className={symbol.className}
              key={`${symbol.family}-${symbol.kind}-${symbol.className}`}
              kind={symbol.kind}
              palette={HIPPIE_SCHEMES[symbol.scheme]}
            />
          ),
        )}

        <span className="relative z-10 my-auto flex w-full flex-col gap-2">
          <span
            className="flex items-center gap-2 rounded-lg p-2.5 shadow-sm"
            style={{ backgroundColor: colors.card }}
          >
            {theme.ambience ? (
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: colors.primary }}
              >
                {CardIcon ? (
                  <CardIcon
                    className="size-3.5"
                    style={{ color: pickContrastColor(colors.primary) }}
                  />
                ) : null}
              </span>
            ) : (
              <span
                className="h-5 w-5 shrink-0 rounded-full"
                style={{ backgroundColor: colors.primary }}
              />
            )}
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

          {theme.ambience ? null : (
            <span
              className="text-right text-xs font-semibold"
              style={{ color: colors.foreground }}
            >
              Aa
            </span>
          )}
        </span>

        {theme.ambience ? (
          <span
            aria-hidden
            className="absolute top-2 right-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm"
          >
            {BadgeIcon ? <BadgeIcon className="size-3.5" /> : null}
          </span>
        ) : null}
      </span>

      <span className="flex items-center justify-between gap-1 px-1">
        <span className="flex min-w-0 flex-col">
          <span
            className={`truncate text-sm font-semibold ${
              selected ? "text-primary" : "text-foreground"
            }`}
          >
            {t(theme.labelKey)}
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            {t(theme.taglineKey)}
          </span>
        </span>

        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
            selected
              ? "bg-primary text-primary-foreground"
              : "border border-border"
          }`}
        >
          {selected ? <Check className="size-3" /> : null}
        </span>
      </span>
    </button>
  );
}
