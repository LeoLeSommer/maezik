"use client";

import {
  Check,
  MoonStar,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
  Zap,
} from "lucide-react";
import type { ComponentType, CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import FlowerIcon from "@/shared/components/FlowerIcon";
import HippieSymbolIcon from "@/shared/components/HippieSymbolIcon";
import PeaceIcon from "@/shared/components/PeaceIcon";
import PopPunkSymbolIcon from "@/shared/components/PopPunkSymbolIcon";
import { HIPPIE_COLORS, HIPPIE_SCHEMES } from "@/shared/helpers/hippiePalette";
import {
  POP_PUNK_COLORS,
  POP_PUNK_SCHEMES,
} from "@/shared/helpers/popPunkPalette";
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

type ThemeIcon = ComponentType<{
  className?: string;
  style?: CSSProperties;
}>;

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

const AMBIENCE_CARD_ICONS = {
  snow: TreePine,
  stars: MoonStar,
  zine: Zap,
  petals: FlowerIcon,
} satisfies Record<AmbienceId, ThemeIcon>;

const AMBIENCE_BADGES = {
  snow: Snowflake,
  stars: Sparkles,
  zine: Star,
  petals: PeaceIcon,
} satisfies Record<AmbienceId, ThemeIcon>;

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
  const isPopPunk = theme.ambience === "zine";
  const isHippie = theme.ambience === "petals";
  const CardIcon = theme.ambience ? AMBIENCE_CARD_ICONS[theme.ambience] : null;
  const BadgeIcon = theme.ambience ? AMBIENCE_BADGES[theme.ambience] : null;
  const previewBackdrop = isHippie
    ? [
        `radial-gradient(90% 95% at 8% 0%, ${HIPPIE_COLORS.pink}66, transparent 62%)`,
        `radial-gradient(85% 90% at 95% 4%, ${HIPPIE_COLORS.orange}66, transparent 62%)`,
        `radial-gradient(90% 85% at 50% 108%, ${HIPPIE_COLORS.lime}66, transparent 65%)`,
      ].join(", ")
    : isPopPunk
      ? [
          `radial-gradient(90% 95% at 6% 0%, ${POP_PUNK_COLORS.pink}66, transparent 62%)`,
          `radial-gradient(85% 90% at 96% 6%, ${POP_PUNK_COLORS.yellow}4d, transparent 62%)`,
          `radial-gradient(90% 85% at 52% 110%, ${POP_PUNK_COLORS.red}4d, transparent 65%)`,
        ].join(", ")
      : `radial-gradient(120% 110% at 10% 0%, ${colors.primary}33, transparent 62%), radial-gradient(90% 90% at 100% 100%, ${colors.surface}BB, transparent 68%)`;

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
          backgroundImage: previewBackdrop,
        }}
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

        {isPopPunk ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-0 h-2"
              style={{
                backgroundImage: `linear-gradient(90deg, ${POP_PUNK_COLORS.pink} 0 33.3%, ${POP_PUNK_COLORS.yellow} 33.3% 66.6%, ${POP_PUNK_COLORS.red} 66.6% 100%)`,
              }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: POP_PUNK_COLORS.pink,
                maskImage: "var(--pop-cracks)",
                maskSize: "700px 700px",
                opacity: 0.45,
              }}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute -top-5 -left-5 size-24"
              kind="bolt"
              palette={POP_PUNK_SCHEMES.riot}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute -bottom-4 left-2 size-20"
              kind="cassette"
              palette={POP_PUNK_SCHEMES.scream}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-2 right-14 size-9"
              kind="mic"
              palette={POP_PUNK_SCHEMES.vandal}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute bottom-2 left-24 size-7"
              kind="star"
              palette={POP_PUNK_SCHEMES.acid}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-2 left-20 size-8"
              kind="cross"
              palette={POP_PUNK_SCHEMES.blood}
            />
            <PopPunkSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-1 right-24 size-8"
              kind="skull"
              palette={POP_PUNK_SCHEMES.ghost}
            />
          </>
        ) : null}

        {isHippie ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-0 h-1.5"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, #FF2E88, #FF8A1E, #FFD23F, #B6D93C, #2ED3C6, #8E44AD)",
              }}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute -top-4 -left-4 size-24"
              kind="daisy"
              palette={HIPPIE_SCHEMES.candy}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute -bottom-3 left-1 size-20"
              kind="rainbow"
              palette={HIPPIE_SCHEMES.tangerine}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute -right-5 -bottom-5 size-28"
              kind="peaceflower"
              palette={HIPPIE_SCHEMES.sunset}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-1 right-14 size-9"
              kind="smiley"
              palette={HIPPIE_SCHEMES.sunny}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute bottom-2 left-24 size-7"
              kind="star"
              palette={HIPPIE_SCHEMES.grape}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-2 left-20 size-7"
              kind="heart"
              palette={HIPPIE_SCHEMES.cherry}
            />
            <HippieSymbolIcon
              aria-hidden
              className="pointer-events-none absolute top-1 right-24 size-8"
              kind="paisley"
              palette={HIPPIE_SCHEMES.meadow}
            />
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
