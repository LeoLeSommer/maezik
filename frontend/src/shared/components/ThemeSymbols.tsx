"use client";

import type { CSSProperties } from "react";

import AnarchyIcon from "@/shared/components/AnarchyIcon";
import HippieSymbolIcon, {
  type HippieSymbolKind,
} from "@/shared/components/HippieSymbolIcon";
import {
  HIPPIE_SCHEMES,
  type HippieSchemeId,
} from "@/shared/helpers/hippiePalette";
import type { ThemeEntry } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeSymbolsProps = {
  theme: ThemeEntry;
  compact: boolean;
};

type SymbolMotion = "float" | "sway" | "pulse";

type SymbolSpec = {
  left: string;
  top: string;
  size: number;
  rotate: number;
  opacity: number;
  delay: string;
  duration: string;
  spin?: boolean;
};

type PunkSymbolSpec = SymbolSpec & {
  kind: "anarchy";
};

type HippieSymbolSpec = SymbolSpec & {
  kind: HippieSymbolKind;
  scheme?: HippieSchemeId;
  motion?: SymbolMotion;
};

const PUNK_SYMBOLS: readonly PunkSymbolSpec[] = [
  {
    kind: "anarchy",
    left: "4%",
    top: "12%",
    size: 46,
    rotate: -14,
    opacity: 0.2,
    delay: "0s",
    duration: "15s",
  },
  {
    kind: "anarchy",
    left: "17%",
    top: "68%",
    size: 30,
    rotate: 9,
    opacity: 0.14,
    delay: "-4s",
    duration: "18s",
  },
  {
    kind: "anarchy",
    left: "30%",
    top: "26%",
    size: 58,
    rotate: 16,
    opacity: 0.12,
    delay: "-8s",
    duration: "21s",
  },
  {
    kind: "anarchy",
    left: "45%",
    top: "84%",
    size: 38,
    rotate: -8,
    opacity: 0.16,
    delay: "-2s",
    duration: "16s",
  },
  {
    kind: "anarchy",
    left: "57%",
    top: "16%",
    size: 34,
    rotate: 12,
    opacity: 0.18,
    delay: "-11s",
    duration: "19s",
  },
  {
    kind: "anarchy",
    left: "69%",
    top: "60%",
    size: 66,
    rotate: -18,
    opacity: 0.1,
    delay: "-6s",
    duration: "23s",
  },
  {
    kind: "anarchy",
    left: "83%",
    top: "30%",
    size: 40,
    rotate: 7,
    opacity: 0.16,
    delay: "-9s",
    duration: "17s",
  },
  {
    kind: "anarchy",
    left: "92%",
    top: "76%",
    size: 28,
    rotate: -10,
    opacity: 0.15,
    delay: "-3s",
    duration: "20s",
  },
  {
    kind: "anarchy",
    left: "10%",
    top: "44%",
    size: 24,
    rotate: 20,
    opacity: 0.12,
    delay: "-13s",
    duration: "22s",
  },
  {
    kind: "anarchy",
    left: "51%",
    top: "46%",
    size: 26,
    rotate: -6,
    opacity: 0.1,
    delay: "-5s",
    duration: "24s",
  },
  {
    kind: "anarchy",
    left: "76%",
    top: "8%",
    size: 32,
    rotate: 14,
    opacity: 0.14,
    delay: "-15s",
    duration: "18s",
  },
  {
    kind: "anarchy",
    left: "37%",
    top: "58%",
    size: 22,
    rotate: -16,
    opacity: 0.12,
    delay: "-7s",
    duration: "16s",
  },
  {
    kind: "anarchy",
    left: "64%",
    top: "90%",
    size: 36,
    rotate: 10,
    opacity: 0.13,
    delay: "-12s",
    duration: "21s",
  },
  {
    kind: "anarchy",
    left: "5%",
    top: "88%",
    size: 32,
    rotate: -20,
    opacity: 0.15,
    delay: "-17s",
    duration: "19s",
  },
];

// Even entries are the ones kept on compact screens, so each pair starts with
// the symbol that carries the composition and ends with a filler.
const HIPPIE_SYMBOLS: readonly HippieSymbolSpec[] = [
  {
    kind: "daisy",
    scheme: "candy",
    left: "-5%",
    top: "2%",
    size: 240,
    rotate: -10,
    opacity: 0.92,
    delay: "0s",
    duration: "26s",
    spin: true,
  },
  {
    kind: "peace",
    scheme: "lagoon",
    left: "28%",
    top: "18%",
    size: 26,
    rotate: -8,
    opacity: 1,
    delay: "-4s",
    duration: "4.2s",
    motion: "pulse",
  },
  {
    kind: "sun",
    scheme: "sunburst",
    left: "12%",
    top: "34%",
    size: 135,
    rotate: 0,
    opacity: 0.95,
    delay: "-6s",
    duration: "24s",
    spin: true,
  },
  {
    kind: "star",
    scheme: "cherry",
    left: "33%",
    top: "34%",
    size: 38,
    rotate: 16,
    opacity: 1,
    delay: "-9s",
    duration: "17s",
    spin: true,
  },
  {
    kind: "rainbow",
    scheme: "tangerine",
    left: "3%",
    top: "72%",
    size: 220,
    rotate: -16,
    opacity: 0.92,
    delay: "-3s",
    duration: "22s",
    motion: "sway",
  },
  {
    kind: "daisy",
    scheme: "tangerine",
    left: "45%",
    top: "58%",
    size: 26,
    rotate: 0,
    opacity: 1,
    delay: "-1.5s",
    duration: "3.8s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "peaceflower",
    scheme: "candy",
    left: "46%",
    top: "24%",
    size: 92,
    rotate: 10,
    opacity: 0.95,
    delay: "-11s",
    duration: "20s",
    spin: true,
  },
  {
    kind: "smiley",
    scheme: "citrus",
    left: "7%",
    top: "24%",
    size: 46,
    rotate: -10,
    opacity: 1,
    delay: "-7s",
    duration: "18s",
  },
  {
    kind: "smiley",
    scheme: "sunny",
    left: "58%",
    top: "34%",
    size: 150,
    rotate: 6,
    opacity: 0.95,
    delay: "-14s",
    duration: "24s",
  },
  {
    kind: "star",
    scheme: "sunburst",
    left: "71%",
    top: "28%",
    size: 24,
    rotate: 10,
    opacity: 1,
    delay: "-2.2s",
    duration: "4.6s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "peaceflower",
    scheme: "sunset",
    left: "86%",
    top: "58%",
    size: 250,
    rotate: 12,
    opacity: 0.92,
    delay: "-8s",
    duration: "30s",
    spin: true,
  },
  {
    kind: "peace",
    scheme: "meadow",
    left: "25%",
    top: "60%",
    size: 48,
    rotate: 12,
    opacity: 1,
    delay: "-5s",
    duration: "19s",
  },
  {
    kind: "burst",
    scheme: "lagoon",
    left: "42%",
    top: "-6%",
    size: 160,
    rotate: 8,
    opacity: 0.95,
    delay: "-12s",
    duration: "22s",
    spin: true,
  },
  {
    kind: "daisy",
    scheme: "grape",
    left: "60%",
    top: "92%",
    size: 24,
    rotate: 0,
    opacity: 1,
    delay: "-3.1s",
    duration: "4s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "watermelon",
    scheme: "cherry",
    left: "66%",
    top: "82%",
    size: 96,
    rotate: 14,
    opacity: 0.95,
    delay: "-10s",
    duration: "18s",
    motion: "sway",
  },
  {
    kind: "daisy",
    scheme: "lagoon",
    left: "40%",
    top: "6%",
    size: 42,
    rotate: -10,
    opacity: 1,
    delay: "-16s",
    duration: "21s",
    spin: true,
  },
  {
    kind: "bloom",
    scheme: "tangerine",
    left: "90%",
    top: "16%",
    size: 140,
    rotate: 14,
    opacity: 0.95,
    delay: "-2s",
    duration: "24s",
    spin: true,
  },
  {
    kind: "heart",
    scheme: "cherry",
    left: "86%",
    top: "6%",
    size: 22,
    rotate: 14,
    opacity: 1,
    delay: "-0.8s",
    duration: "3.6s",
    motion: "pulse",
  },
  {
    kind: "paisley",
    scheme: "meadow",
    left: "74%",
    top: "-8%",
    size: 210,
    rotate: 18,
    opacity: 0.92,
    delay: "-18s",
    duration: "28s",
    spin: true,
  },
  {
    kind: "heart",
    scheme: "grape",
    left: "18%",
    top: "74%",
    size: 40,
    rotate: -14,
    opacity: 1,
    delay: "-6s",
    duration: "16s",
    motion: "sway",
  },
  {
    kind: "star",
    scheme: "grape",
    left: "35%",
    top: "46%",
    size: 80,
    rotate: -14,
    opacity: 0.95,
    delay: "-13s",
    duration: "20s",
    spin: true,
  },
  {
    kind: "burst",
    scheme: "candy",
    left: "3%",
    top: "42%",
    size: 22,
    rotate: 0,
    opacity: 1,
    delay: "-2.6s",
    duration: "4.4s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "heart",
    scheme: "cherry",
    left: "27%",
    top: "80%",
    size: 150,
    rotate: -10,
    opacity: 0.95,
    delay: "-20s",
    duration: "20s",
    motion: "sway",
  },
  {
    kind: "burst",
    scheme: "sunny",
    left: "75%",
    top: "12%",
    size: 50,
    rotate: 0,
    opacity: 1,
    delay: "-9s",
    duration: "19s",
    spin: true,
  },
  {
    kind: "daisy",
    scheme: "sunny",
    left: "20%",
    top: "10%",
    size: 88,
    rotate: 12,
    opacity: 0.95,
    delay: "-4s",
    duration: "23s",
    spin: true,
  },
  {
    kind: "smiley",
    scheme: "sunny",
    left: "79%",
    top: "70%",
    size: 26,
    rotate: 8,
    opacity: 1,
    delay: "-1.2s",
    duration: "4.8s",
    motion: "pulse",
  },
  {
    kind: "peace",
    scheme: "grape",
    left: "48%",
    top: "66%",
    size: 130,
    rotate: -8,
    opacity: 0.95,
    delay: "-15s",
    duration: "22s",
  },
  {
    kind: "paisley",
    scheme: "candy",
    left: "63%",
    top: "60%",
    size: 52,
    rotate: -12,
    opacity: 1,
    delay: "-11s",
    duration: "18s",
  },
  {
    kind: "bloom",
    scheme: "lagoon",
    left: "5%",
    top: "54%",
    size: 84,
    rotate: -8,
    opacity: 0.95,
    delay: "-7s",
    duration: "21s",
    spin: true,
  },
  {
    kind: "star",
    scheme: "lagoon",
    left: "14%",
    top: "56%",
    size: 20,
    rotate: -10,
    opacity: 1,
    delay: "-3.4s",
    duration: "3.9s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "sun",
    scheme: "citrus",
    left: "57%",
    top: "6%",
    size: 78,
    rotate: 0,
    opacity: 0.95,
    delay: "-17s",
    duration: "20s",
    spin: true,
  },
  {
    kind: "bloom",
    scheme: "meadow",
    left: "91%",
    top: "84%",
    size: 54,
    rotate: 10,
    opacity: 1,
    delay: "-5s",
    duration: "17s",
    spin: true,
  },
  {
    kind: "heart",
    scheme: "tangerine",
    left: "83%",
    top: "44%",
    size: 74,
    rotate: 12,
    opacity: 0.95,
    delay: "-10s",
    duration: "19s",
    motion: "sway",
  },
  {
    kind: "watermelon",
    scheme: "sunny",
    left: "53%",
    top: "48%",
    size: 46,
    rotate: -12,
    opacity: 1,
    delay: "-14s",
    duration: "16s",
    motion: "sway",
  },
  {
    kind: "star",
    scheme: "sunburst",
    left: "13%",
    top: "90%",
    size: 72,
    rotate: 10,
    opacity: 0.95,
    delay: "-19s",
    duration: "22s",
    spin: true,
  },
];

const HIPPIE_COMPACT_SCALE = 0.55;

export default function ThemeSymbols({ theme, compact }: ThemeSymbolsProps) {
  const { colors } = useTheme();
  const isPunk = theme.ambience === "glitch";
  const specs: readonly (PunkSymbolSpec | HippieSymbolSpec)[] = isPunk
    ? PUNK_SYMBOLS.filter((_, index) => !compact || index % 2 === 0)
    : HIPPIE_SYMBOLS.filter((_, index) => !compact || index % 2 === 0);
  const punkPalette = [colors.primary, colors.foreground, colors.destructive];

  return (
    <div aria-hidden className="absolute inset-0">
      {specs.map((spec, index) => {
        const key = `${spec.kind}-${spec.left}-${spec.top}`;
        const glyphClassName = spec.spin
          ? "theme-symbol-spin h-full w-full"
          : "h-full w-full";
        const iconStyle: CSSProperties = {
          transform: `rotate(${spec.rotate}deg)`,
        };

        if (spec.kind === "anarchy") {
          const size = spec.size * (compact ? 0.8 : 1);

          return (
            <span
              aria-hidden
              className="theme-symbol absolute"
              key={key}
              style={{
                animationDelay: spec.delay,
                animationDuration: spec.duration,
                color:
                  punkPalette[index % punkPalette.length] ?? colors.primary,
                height: size,
                left: spec.left,
                opacity: spec.opacity,
                top: spec.top,
                width: size,
              }}
            >
              <span className="block h-full w-full" style={iconStyle}>
                <AnarchyIcon className={glyphClassName} />
              </span>
            </span>
          );
        }

        const size = spec.size * (compact ? HIPPIE_COMPACT_SCALE : 1);
        const symbolStyle = {
          "--amp": `${Math.round(size * 0.14)}px`,
          "--delay": spec.delay,
          "--duration": spec.duration,
          "--enter": `${(index % 10) * 0.06}s`,
          height: size,
          left: spec.left,
          opacity: spec.opacity,
          top: spec.top,
          width: size,
        } as CSSProperties;

        return (
          <span
            aria-hidden
            className={`theme-hippie-${spec.motion ?? "float"} absolute`}
            key={key}
            style={symbolStyle}
          >
            <span className="block h-full w-full" style={iconStyle}>
              <HippieSymbolIcon
                className={glyphClassName}
                kind={spec.kind}
                palette={HIPPIE_SCHEMES[spec.scheme ?? "candy"]}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
