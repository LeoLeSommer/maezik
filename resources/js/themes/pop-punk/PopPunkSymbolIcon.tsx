import type { ComponentType, CSSProperties, SVGProps } from "react";

import {
  POP_PUNK_COLORS,
  POP_PUNK_SCHEMES,
  type PopPunkScheme,
} from "@/themes/pop-punk/palette";

import Bolt from "./symbols/bolt.svg?react";
import Cassette from "./symbols/cassette.svg?react";
import Checker from "./symbols/checker.svg?react";
import Cross from "./symbols/cross.svg?react";
import Guitar from "./symbols/guitar.svg?react";
import GuitarClassic from "./symbols/guitarClassic.svg?react";
import Mic from "./symbols/mic.svg?react";
import Skull from "./symbols/skull.svg?react";
import Star from "./symbols/star.svg?react";
import Vinyl from "./symbols/vinyl.svg?react";

export type PopPunkSymbolKind =
  | "bolt"
  | "star"
  | "skull"
  | "guitar"
  | "guitarClassic"
  | "mic"
  | "cassette"
  | "vinyl"
  | "checker"
  | "cross";

export type PopPunkSymbolProps = SVGProps<SVGSVGElement> & {
  kind: PopPunkSymbolKind;
  palette?: PopPunkScheme;
};

const { ink: INK, paper: PAPER } = POP_PUNK_COLORS;

const DEFAULT_PALETTES: Record<PopPunkSymbolKind, PopPunkScheme> = {
  bolt: POP_PUNK_SCHEMES.riot,
  star: POP_PUNK_SCHEMES.acid,
  skull: POP_PUNK_SCHEMES.ghost,
  guitar: POP_PUNK_SCHEMES.venom,
  guitarClassic: POP_PUNK_SCHEMES.riot,
  mic: POP_PUNK_SCHEMES.vandal,
  cassette: POP_PUNK_SCHEMES.scream,
  vinyl: POP_PUNK_SCHEMES.static,
  checker: POP_PUNK_SCHEMES.hazard,
  cross: POP_PUNK_SCHEMES.blood,
};

const SYMBOLS: Record<
  PopPunkSymbolKind,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  bolt: Bolt,
  star: Star,
  skull: Skull,
  guitar: Guitar,
  guitarClassic: GuitarClassic,
  mic: Mic,
  cassette: Cassette,
  vinyl: Vinyl,
  checker: Checker,
  cross: Cross,
};

export default function PopPunkSymbolIcon({
  kind,
  palette,
  style,
  ...props
}: PopPunkSymbolProps) {
  const [outer, inner, core] = palette ?? DEFAULT_PALETTES[kind];
  const Symbol = SYMBOLS[kind];
  const symbolStyle = {
    "--symbol-ink": INK,
    "--symbol-paper": PAPER,
    "--symbol-outer": outer,
    "--symbol-inner": inner,
    "--symbol-core": core,
    ...style,
  } as CSSProperties;

  return <Symbol viewBox="0 0 48 48" {...props} style={symbolStyle} />;
}
