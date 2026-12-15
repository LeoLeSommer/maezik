import type { ComponentType, CSSProperties, SVGProps } from "react";

import {
  HIPPIE_COLORS,
  HIPPIE_SCHEMES,
  type HippieScheme,
} from "@/themes/hippie/palette";

import Bloom from "./symbols/bloom.svg?react";
import Burst from "./symbols/burst.svg?react";
import Daisy from "./symbols/daisy.svg?react";
import Heart from "./symbols/heart.svg?react";
import Paisley from "./symbols/paisley.svg?react";
import Peace from "./symbols/peace.svg?react";
import Peaceflower from "./symbols/peaceflower.svg?react";
import Rainbow from "./symbols/rainbow.svg?react";
import Smiley from "./symbols/smiley.svg?react";
import Star from "./symbols/star.svg?react";
import Sun from "./symbols/sun.svg?react";
import Watermelon from "./symbols/watermelon.svg?react";

export type HippieSymbolKind =
  | "daisy"
  | "bloom"
  | "peaceflower"
  | "peace"
  | "smiley"
  | "star"
  | "heart"
  | "paisley"
  | "sun"
  | "rainbow"
  | "burst"
  | "watermelon";

export type HippieSymbolProps = SVGProps<SVGSVGElement> & {
  kind: HippieSymbolKind;
  palette?: HippieScheme;
};

const { ink: INK, cream: CREAM } = HIPPIE_COLORS;

const DEFAULT_PALETTES: Record<HippieSymbolKind, HippieScheme> = {
  daisy: HIPPIE_SCHEMES.candy,
  bloom: HIPPIE_SCHEMES.sunset,
  peaceflower: HIPPIE_SCHEMES.tangerine,
  peace: HIPPIE_SCHEMES.lagoon,
  smiley: HIPPIE_SCHEMES.sunny,
  star: HIPPIE_SCHEMES.grape,
  heart: HIPPIE_SCHEMES.cherry,
  paisley: HIPPIE_SCHEMES.meadow,
  sun: HIPPIE_SCHEMES.sunburst,
  rainbow: HIPPIE_SCHEMES.candy,
  burst: HIPPIE_SCHEMES.candy,
  watermelon: HIPPIE_SCHEMES.cherry,
};

const SYMBOLS: Record<
  HippieSymbolKind,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  daisy: Daisy,
  bloom: Bloom,
  peaceflower: Peaceflower,
  peace: Peace,
  smiley: Smiley,
  star: Star,
  heart: Heart,
  paisley: Paisley,
  sun: Sun,
  rainbow: Rainbow,
  burst: Burst,
  watermelon: Watermelon,
};

export default function HippieSymbolIcon({
  kind,
  palette,
  style,
  ...props
}: HippieSymbolProps) {
  const [outer, inner, core] = palette ?? DEFAULT_PALETTES[kind];
  const Symbol = SYMBOLS[kind];
  const symbolStyle = {
    "--symbol-ink": INK,
    "--symbol-paper": CREAM,
    "--symbol-outer": outer,
    "--symbol-inner": inner,
    "--symbol-core": core,
    ...style,
  } as CSSProperties;

  return <Symbol viewBox="0 0 48 48" {...props} style={symbolStyle} />;
}
