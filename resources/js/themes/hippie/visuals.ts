import type { HippieSymbolKind } from "@/themes/hippie/HippieSymbolIcon";
import { HIPPIE_COLORS } from "@/themes/hippie/palette";
import type { HippieSchemeId } from "@/themes/hippie/palette";
import type { SymbolPlacement } from "@/themes/kit/symbolTypes";

export type HippieFloatingSymbol = SymbolPlacement & {
  kind: HippieSymbolKind;
  scheme: HippieSchemeId;
  motion?: "float" | "sway" | "pulse";
};

export type HippieDecoration = {
  kind: HippieSymbolKind;
  scheme: HippieSchemeId;
  className: string;
};

type HippieVisuals = {
  layers: readonly string[];
  symbols: readonly HippieFloatingSymbol[];
  preview: {
    backdrop: () => string;
    stripe: { className: string; backgroundImage: string };
    card: {
      texture: { className: string; color: () => string };
      backgroundColor: () => string;
      boxShadow: string;
    };
    symbols: readonly HippieDecoration[];
  };
  profile: {
    stripe: boolean;
    symbols: readonly HippieDecoration[];
  };
};

const HIPPIE_SYMBOLS: readonly HippieFloatingSymbol[] = [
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

const HIPPIE_STRIPE = {
  className: "pointer-events-none absolute inset-x-0 top-0 z-0 h-1.5",
  backgroundImage: `linear-gradient(90deg, ${HIPPIE_COLORS.pink}, ${HIPPIE_COLORS.orange}, ${HIPPIE_COLORS.yellow}, ${HIPPIE_COLORS.lime}, ${HIPPIE_COLORS.teal}, ${HIPPIE_COLORS.purple})`,
};

export const HIPPIE_VISUALS: HippieVisuals = {
  layers: ["ambience-rays", "ambience-confetti"],
  symbols: HIPPIE_SYMBOLS,
  preview: {
    backdrop: () =>
      [
        `radial-gradient(90% 95% at 8% 0%, ${HIPPIE_COLORS.pink}66, transparent 62%)`,
        `radial-gradient(85% 90% at 95% 4%, ${HIPPIE_COLORS.orange}66, transparent 62%)`,
        `radial-gradient(90% 85% at 50% 108%, ${HIPPIE_COLORS.lime}66, transparent 65%)`,
      ].join(", "),
    stripe: HIPPIE_STRIPE,
    card: {
      texture: {
        className: "theme-profile-dots",
        color: () => HIPPIE_COLORS.pink,
      },
      backgroundColor: () =>
        `color-mix(in srgb, ${HIPPIE_COLORS.pink} 18%, ${HIPPIE_COLORS.cream})`,
      boxShadow: `0 0 0 2px ${HIPPIE_COLORS.ink}, 2px 3px 0 ${HIPPIE_COLORS.pink}`,
    },
    symbols: [
      {
        kind: "daisy",
        scheme: "candy",
        className: "pointer-events-none absolute -top-4 -left-4 size-24",
      },
      {
        kind: "rainbow",
        scheme: "tangerine",
        className: "pointer-events-none absolute -bottom-3 left-1 size-20",
      },
      {
        kind: "peaceflower",
        scheme: "sunset",
        className: "pointer-events-none absolute -right-5 -bottom-5 size-28",
      },
      {
        kind: "smiley",
        scheme: "sunny",
        className: "pointer-events-none absolute top-1 right-14 size-9",
      },
      {
        kind: "star",
        scheme: "grape",
        className: "pointer-events-none absolute bottom-2 left-24 size-7",
      },
      {
        kind: "heart",
        scheme: "cherry",
        className: "pointer-events-none absolute top-2 left-20 size-7",
      },
      {
        kind: "paisley",
        scheme: "meadow",
        className: "pointer-events-none absolute top-1 right-24 size-8",
      },
    ],
  },
  profile: {
    stripe: true,
    symbols: [
      {
        kind: "daisy",
        scheme: "candy",
        className:
          "theme-symbol-spin pointer-events-none absolute -top-6 -right-6 size-28",
      },
      {
        kind: "heart",
        scheme: "cherry",
        className:
          "pointer-events-none absolute -top-4 -left-4 size-20 -rotate-12",
      },
    ],
  },
};
