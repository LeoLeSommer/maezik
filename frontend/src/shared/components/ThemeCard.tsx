"use client";

import {
  Check,
  Flower2,
  MoonStar,
  Snowflake,
  Sparkles,
  TreePine,
  Zap,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { pickContrastColor } from "@/shared/helpers/themeColor";
import {
  resolveThemeColors,
  type AmbienceId,
  type ThemeEntry,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type ThemeCardProps = {
  theme: ThemeEntry;
  tintId: TintId;
  selected: boolean;
  onPress: () => void;
};

const SNOWFLAKES = [
  { left: "6%", size: 3, opacity: 0.9, delay: "0s" },
  { left: "18%", size: 2, opacity: 0.7, delay: "-2.4s" },
  { left: "31%", size: 4, opacity: 0.85, delay: "-4.8s" },
  { left: "44%", size: 2, opacity: 0.6, delay: "-1.2s" },
  { left: "57%", size: 3, opacity: 0.9, delay: "-3.6s" },
  { left: "69%", size: 2, opacity: 0.7, delay: "-5.4s" },
  { left: "82%", size: 4, opacity: 0.85, delay: "-0.6s" },
  { left: "93%", size: 2, opacity: 0.6, delay: "-3s" },
] as const;

const STARS = [
  { left: "8%", top: "18%", size: 2, delay: "0s" },
  { left: "22%", top: "64%", size: 1.5, delay: "-1.1s" },
  { left: "34%", top: "30%", size: 2.5, delay: "-2.2s" },
  { left: "47%", top: "76%", size: 1.5, delay: "-0.6s" },
  { left: "58%", top: "12%", size: 2, delay: "-1.7s" },
  { left: "66%", top: "58%", size: 1.5, delay: "-2.6s" },
  { left: "78%", top: "24%", size: 2.5, delay: "-0.9s" },
  { left: "88%", top: "70%", size: 2, delay: "-2s" },
  { left: "94%", top: "38%", size: 1.5, delay: "-1.3s" },
  { left: "14%", top: "42%", size: 1.5, delay: "-2.9s" },
] as const;

const PETALS = [
  { left: "10%", top: "22%", size: 5, delay: "0s", opacity: 0.7 },
  { left: "24%", top: "70%", size: 4, delay: "-1.8s", opacity: 0.5 },
  { left: "38%", top: "38%", size: 6, delay: "-3.4s", opacity: 0.65 },
  { left: "55%", top: "76%", size: 4, delay: "-0.9s", opacity: 0.45 },
  { left: "72%", top: "30%", size: 5, delay: "-2.6s", opacity: 0.6 },
  { left: "88%", top: "62%", size: 4, delay: "-4.2s", opacity: 0.5 },
] as const;

const AMBIENCE_CARD_ICONS = {
  snow: TreePine,
  stars: MoonStar,
  glitch: Zap,
  petals: Flower2,
} satisfies Record<AmbienceId, typeof TreePine>;

const AMBIENCE_BADGES = {
  snow: Snowflake,
  stars: Sparkles,
  glitch: Zap,
  petals: Flower2,
} satisfies Record<AmbienceId, typeof Snowflake>;

export default function ThemeCard({
  theme,
  tintId,
  selected,
  onPress,
}: ThemeCardProps) {
  const { t } = useTranslation();
  const colors = resolveThemeColors(theme.id, tintId);
  const isChristmas = theme.ambience === "snow";
  const isSpace = theme.ambience === "stars";
  const isPunk = theme.ambience === "glitch";
  const isHippie = theme.ambience === "petals";
  const CardIcon = theme.ambience ? AMBIENCE_CARD_ICONS[theme.ambience] : null;
  const BadgeIcon = theme.ambience ? AMBIENCE_BADGES[theme.ambience] : null;

  return (
    <button
      aria-label={t(theme.labelKey)}
      aria-pressed={selected}
      className={`flex w-full flex-col gap-2 rounded-2xl border p-2 text-left transition active:scale-[0.98] ${
        selected
          ? "border-ring bg-surface"
          : "border-border bg-background hover:bg-muted"
      }`}
      onClick={onPress}
      type="button"
    >
      <span
        className="relative flex h-28 overflow-hidden rounded-xl px-3"
        style={{ backgroundColor: colors.background }}
      >
        {isChristmas ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-linear-to-b from-white/10 to-transparent"
            />
            {SNOWFLAKES.map((flake) => (
              <span
                aria-hidden
                className="theme-snowflake absolute rounded-full bg-white"
                key={`${flake.left}-${flake.delay}`}
                style={{
                  animationDelay: flake.delay,
                  height: flake.size,
                  left: flake.left,
                  opacity: flake.opacity,
                  top: -6,
                  width: flake.size,
                }}
              />
            ))}
          </>
        ) : null}

        {isSpace ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 h-14 w-24 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-[50%] border"
              style={{ borderColor: colors.primary, opacity: 0.45 }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-[32%] left-[68%] h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
            {STARS.map((star) => (
              <span
                aria-hidden
                className="theme-star absolute rounded-full bg-white"
                key={`${star.left}-${star.top}`}
                style={{
                  animationDelay: star.delay,
                  height: star.size,
                  left: star.left,
                  top: star.top,
                  width: star.size,
                }}
              />
            ))}
          </>
        ) : null}

        {isPunk ? (
          <>
            <span
              aria-hidden
              className="theme-glitch-bar pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `repeating-linear-gradient(135deg, ${colors.primary} 0 2px, transparent 2px 16px)`,
              }}
            />
            <Zap
              aria-hidden
              className="pointer-events-none absolute -right-1 -bottom-2 size-16 opacity-20"
              style={{ color: colors.primary }}
            />
          </>
        ) : null}

        {isHippie ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full"
              style={{ backgroundColor: colors.primary, opacity: 0.18 }}
            />
            {PETALS.map((petal) => (
              <span
                aria-hidden
                className="theme-petal pointer-events-none absolute"
                key={`${petal.left}-${petal.delay}`}
                style={{
                  animationDelay: petal.delay,
                  backgroundColor: colors.primary,
                  borderRadius: "60% 40% 55% 45%",
                  height: petal.size,
                  left: petal.left,
                  opacity: petal.opacity,
                  top: petal.top,
                  width: petal.size,
                }}
              />
            ))}
          </>
        ) : null}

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
