"use client";

import type { CSSProperties } from "react";

import HippieSymbolIcon, {
  type HippieSymbolKind,
} from "@/shared/components/HippieSymbolIcon";
import PopPunkSymbolIcon, {
  type PopPunkSymbolKind,
} from "@/shared/components/PopPunkSymbolIcon";
import {
  HIPPIE_SCHEMES,
  type HippieSchemeId,
} from "@/shared/helpers/hippiePalette";
import {
  POP_PUNK_SCHEMES,
  type PopPunkSchemeId,
} from "@/shared/helpers/popPunkPalette";
import type { ThemeEntry } from "@/shared/helpers/themeTokens";

export type ThemeSymbolsProps = {
  theme: ThemeEntry;
  compact: boolean;
};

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

type PopPunkSymbolSpec = SymbolSpec & {
  kind: PopPunkSymbolKind;
  scheme?: PopPunkSchemeId;
  motion?: "drift" | "tilt" | "pulse";
};

type HippieSymbolSpec = SymbolSpec & {
  kind: HippieSymbolKind;
  scheme?: HippieSchemeId;
  motion?: "float" | "sway" | "pulse";
};

const POP_PUNK_SYMBOLS: readonly PopPunkSymbolSpec[] = [
  {
    kind: "bolt",
    scheme: "riot",
    left: "-4%",
    top: "3%",
    size: 250,
    rotate: -12,
    opacity: 0.92,
    delay: "0s",
    duration: "28s",
  },
  {
    kind: "cross",
    scheme: "blood",
    left: "30%",
    top: "20%",
    size: 34,
    rotate: -8,
    opacity: 1,
    delay: "-4s",
    duration: "12s",
    motion: "pulse",
  },
  {
    kind: "star",
    scheme: "acid",
    left: "12%",
    top: "36%",
    size: 140,
    rotate: 10,
    opacity: 0.95,
    delay: "-6s",
    duration: "26s",
    spin: true,
  },
  {
    kind: "checker",
    scheme: "hazard",
    left: "34%",
    top: "40%",
    size: 40,
    rotate: 16,
    opacity: 1,
    delay: "-9s",
    duration: "18s",
  },
  {
    kind: "cassette",
    scheme: "scream",
    left: "2%",
    top: "70%",
    size: 210,
    rotate: -14,
    opacity: 0.92,
    delay: "-3s",
    duration: "24s",
    motion: "tilt",
  },
  {
    kind: "bolt",
    scheme: "acid",
    left: "46%",
    top: "60%",
    size: 24,
    rotate: 0,
    opacity: 1,
    delay: "-1.5s",
    duration: "13s",
    motion: "pulse",
  },
  {
    kind: "mic",
    scheme: "vandal",
    left: "6%",
    top: "24%",
    size: 56,
    rotate: -10,
    opacity: 1,
    delay: "-7s",
    duration: "20s",
  },
  {
    kind: "vinyl",
    scheme: "static",
    left: "58%",
    top: "34%",
    size: 150,
    rotate: 0,
    opacity: 0.95,
    delay: "-14s",
    duration: "30s",
    spin: true,
  },
  {
    kind: "star",
    scheme: "riot",
    left: "72%",
    top: "26%",
    size: 22,
    rotate: 10,
    opacity: 1,
    delay: "-2.2s",
    duration: "12s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "skull",
    scheme: "ghost",
    left: "84%",
    top: "56%",
    size: 240,
    rotate: 12,
    opacity: 0.92,
    delay: "-8s",
    duration: "32s",
    motion: "tilt",
  },
  {
    kind: "checker",
    scheme: "hazard",
    left: "26%",
    top: "58%",
    size: 48,
    rotate: 12,
    opacity: 1,
    delay: "-5s",
    duration: "21s",
  },
  {
    kind: "guitar",
    scheme: "venom",
    left: "60%",
    top: "88%",
    size: 130,
    rotate: -10,
    opacity: 0.95,
    delay: "-3.1s",
    duration: "26s",
    motion: "tilt",
  },
  {
    kind: "guitarClassic",
    scheme: "riot",
    left: "66%",
    top: "78%",
    size: 96,
    rotate: 14,
    opacity: 0.95,
    delay: "-10s",
    duration: "22s",
    motion: "tilt",
  },
  {
    kind: "cross",
    scheme: "riot",
    left: "90%",
    top: "14%",
    size: 120,
    rotate: 0,
    opacity: 0.95,
    delay: "-16s",
    duration: "26s",
    spin: true,
  },
  {
    kind: "bolt",
    scheme: "scream",
    left: "3%",
    top: "44%",
    size: 20,
    rotate: 0,
    opacity: 1,
    delay: "-2.6s",
    duration: "12s",
    motion: "pulse",
  },
  {
    kind: "guitar",
    scheme: "scream",
    left: "28%",
    top: "80%",
    size: 150,
    rotate: -10,
    opacity: 0.95,
    delay: "-20s",
    duration: "22s",
    motion: "tilt",
  },
  {
    kind: "bolt",
    scheme: "blood",
    left: "76%",
    top: "10%",
    size: 54,
    rotate: 0,
    opacity: 0.95,
    delay: "-19s",
    duration: "21s",
  },
  {
    kind: "mic",
    scheme: "static",
    left: "20%",
    top: "8%",
    size: 92,
    rotate: 12,
    opacity: 0.95,
    delay: "-4s",
    duration: "25s",
    motion: "tilt",
  },
  {
    kind: "star",
    scheme: "venom",
    left: "82%",
    top: "36%",
    size: 30,
    rotate: 10,
    opacity: 1,
    delay: "-1.2s",
    duration: "13s",
    motion: "pulse",
    spin: true,
  },
  {
    kind: "vinyl",
    scheme: "ghost",
    left: "48%",
    top: "68%",
    size: 130,
    rotate: 0,
    opacity: 0.95,
    delay: "-15s",
    duration: "28s",
    spin: true,
  },
  {
    kind: "checker",
    scheme: "riot",
    left: "62%",
    top: "60%",
    size: 52,
    rotate: -12,
    opacity: 1,
    delay: "-11s",
    duration: "20s",
  },
  {
    kind: "skull",
    scheme: "ghost",
    left: "8%",
    top: "52%",
    size: 76,
    rotate: -8,
    opacity: 0.95,
    delay: "-7s",
    duration: "23s",
    motion: "tilt",
  },
  {
    kind: "cross",
    scheme: "hazard",
    left: "92%",
    top: "82%",
    size: 46,
    rotate: 12,
    opacity: 0.95,
    delay: "-10s",
    duration: "21s",
    spin: true,
  },
  {
    kind: "bolt",
    scheme: "hazard",
    left: "14%",
    top: "56%",
    size: 20,
    rotate: 10,
    opacity: 1,
    delay: "-3.4s",
    duration: "11s",
    motion: "pulse",
  },
  {
    kind: "cassette",
    scheme: "venom",
    left: "88%",
    top: "6%",
    size: 56,
    rotate: 14,
    opacity: 0.95,
    delay: "-17s",
    duration: "24s",
    motion: "tilt",
  },
  {
    kind: "star",
    scheme: "riot",
    left: "36%",
    top: "46%",
    size: 78,
    rotate: -14,
    opacity: 0.95,
    delay: "-13s",
    duration: "22s",
    spin: true,
  },
  {
    kind: "guitarClassic",
    scheme: "vandal",
    left: "6%",
    top: "90%",
    size: 70,
    rotate: 10,
    opacity: 0.95,
    delay: "-18s",
    duration: "20s",
    motion: "tilt",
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
    duration: "9s",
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
    duration: "8s",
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
    duration: "10s",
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
    duration: "8.5s",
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
    duration: "7.5s",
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
    duration: "9.5s",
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
    duration: "10.5s",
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
    duration: "8.2s",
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

const COMPACT_SCALE = 0.55;

function glyphClassName(spec: SymbolSpec) {
  return spec.spin ? "theme-symbol-spin h-full w-full" : "h-full w-full";
}

function iconStyle(spec: SymbolSpec): CSSProperties {
  return { transform: `rotate(${spec.rotate}deg)` };
}

function symbolStyle(spec: SymbolSpec, index: number, compact: boolean) {
  const size = spec.size * (compact ? COMPACT_SCALE : 1);

  return {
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
}

export default function ThemeSymbols({ theme, compact }: ThemeSymbolsProps) {
  const isPopPunk = theme.ambience === "zine";
  const popPunkSpecs = POP_PUNK_SYMBOLS.filter(
    (_, index) => !compact || index % 2 === 0,
  );
  const hippieSpecs = HIPPIE_SYMBOLS.filter(
    (_, index) => !compact || index % 2 === 0,
  );

  return (
    <div aria-hidden className="absolute inset-0">
      {isPopPunk
        ? popPunkSpecs.map((spec, index) => (
            <span
              aria-hidden
              className={`theme-pop-${spec.motion ?? "drift"} absolute`}
              key={`${spec.kind}-${spec.left}-${spec.top}`}
              style={symbolStyle(spec, index, compact)}
            >
              <span className="block h-full w-full" style={iconStyle(spec)}>
                <PopPunkSymbolIcon
                  className={glyphClassName(spec)}
                  kind={spec.kind}
                  palette={POP_PUNK_SCHEMES[spec.scheme ?? "riot"]}
                />
              </span>
            </span>
          ))
        : hippieSpecs.map((spec, index) => (
            <span
              aria-hidden
              className={`theme-hippie-${spec.motion ?? "float"} absolute`}
              key={`${spec.kind}-${spec.left}-${spec.top}`}
              style={symbolStyle(spec, index, compact)}
            >
              <span className="block h-full w-full" style={iconStyle(spec)}>
                <HippieSymbolIcon
                  className={glyphClassName(spec)}
                  kind={spec.kind}
                  palette={HIPPIE_SCHEMES[spec.scheme ?? "candy"]}
                />
              </span>
            </span>
          ))}
    </div>
  );
}
