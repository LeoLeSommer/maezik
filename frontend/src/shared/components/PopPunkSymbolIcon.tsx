import type { SVGProps } from "react";

import {
  POP_PUNK_COLORS,
  POP_PUNK_SCHEMES,
  type PopPunkScheme,
} from "@/shared/helpers/popPunkPalette";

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

const BOLT_PATH = "M27.5 2.5 9 26.5h11.5L16 45.5 39 19.5H26.5Z";
const BOLT_INNER = "translate(24 24) scale(0.5) translate(-24 -24)";
const CHECKER_CELLS = [
  [0, 0],
  [2, 0],
  [1, 1],
  [3, 1],
  [0, 2],
  [2, 2],
  [1, 3],
  [3, 3],
] as const;

function starPoints(
  outer: number,
  inner: number,
  spikes: number,
  rotation = -90,
) {
  const step = 180 / spikes;
  const points: string[] = [];

  for (let index = 0; index < spikes * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = ((rotation + index * step) * Math.PI) / 180;
    const x = (24 + radius * Math.cos(angle)).toFixed(2);
    const y = (24 + radius * Math.sin(angle)).toFixed(2);
    points.push(`${x} ${y}`);
  }

  return points.join(" ");
}

export default function PopPunkSymbolIcon({
  kind,
  palette,
  ...props
}: PopPunkSymbolProps) {
  const [outer, inner, core] = palette ?? DEFAULT_PALETTES[kind];

  return (
    <svg viewBox="0 0 48 48" {...props}>
      {kind === "bolt" ? (
        <>
          <path
            d={BOLT_PATH}
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <path
            d={BOLT_PATH}
            fill={inner}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="4.4"
            transform={BOLT_INNER}
          />
        </>
      ) : null}

      {kind === "star" ? (
        <>
          <polygon
            fill={outer}
            points={starPoints(21.6, 9.8, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <polygon
            fill={inner}
            points={starPoints(14.2, 6.5, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.4"
          />
          <polygon
            fill={core}
            points={starPoints(7, 3.2, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </>
      ) : null}

      {kind === "skull" ? (
        <>
          <path
            d="M24 3.5C13.6 3.5 7.5 10.8 7.5 19.6c0 4.8 2.3 8.4 5.6 10.6V35c0 1.9 1.5 3.4 3.4 3.4h15c1.9 0 3.4-1.5 3.4-3.4v-4.8c3.3-2.2 5.6-5.8 5.6-10.6C40.5 10.8 34.4 3.5 24 3.5Z"
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.8"
          />
          <ellipse cx="17.2" cy="20.8" fill={INK} rx="4.4" ry="5" />
          <ellipse cx="30.8" cy="20.8" fill={INK} rx="4.4" ry="5" />
          <circle cx="18.4" cy="19.6" fill={inner} r="1.5" />
          <circle cx="32" cy="19.6" fill={inner} r="1.5" />
          <path
            d="M24 25.6 21.6 30h4.8Z"
            fill={INK}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="1.4"
          />
          <path
            d="M20 38.4v-5.6M24 38.4v-5.6M28 38.4v-5.6"
            fill="none"
            stroke={INK}
            strokeLinecap="round"
            strokeWidth="2.2"
          />
        </>
      ) : null}

      {kind === "guitar" ? (
        <g transform="scale(0.09375)">
          <polygon
            fill={outer}
            points="503.872,15.246 423.216,71.132 401.111,55.883 398.111,40.005"
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
          />
          <polygon
            fill={inner}
            points="423.216,71.132 311.521,238.064 273.592,294.751 246.971,276.382 285.289,221.569 401.111,55.883"
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
          />
          <polygon
            fill={outer}
            points="311.976,238.367 250.014,496.752 190.966,397.598 8.124,411.678 284.943,221.33 285.289,221.569 246.971,276.382 273.592,294.751 311.521,238.064"
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
          />
          <path
            d="M102.488,386.465c-2.585,0-5.125-1.23-6.701-3.521c-2.542-3.696-1.605-8.754,2.091-11.295l110.229-75.797c3.698-2.542,8.754-1.605,11.296,2.09c2.542,3.696,1.605,8.754-2.091,11.295l-110.229,75.797C105.677,386.002,104.074,386.465,102.488,386.465z"
            fill={core}
          />
        </g>
      ) : null}

      {kind === "guitarClassic" ? (
        <g transform="scale(0.09375)">
          <path
            d="M48.937,463.059c51.026,51.028,133.755,51.028,184.78,0c25.089-25.088,38.256-57.835,38.253-90.713c0-14.318,3.263-19.587,19.564-32.058c7.147-5.469,15.443-12.881,25.5-22.938c24.644-24.644,20.99-60.226-1.191-91.068l-30.13-30.126c-30.835-22.188-66.421-25.842-91.068-1.194c-10.054,10.057-17.47,18.351-22.939,25.499c-12.469,16.298-17.737,19.562-32.056,19.562c-32.879,0-65.627,13.165-90.714,38.255C-2.09,329.304-2.09,412.034,48.937,463.059z"
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
          />
          <rect
            fill={core}
            height="85.215"
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
            transform="matrix(-0.7071 -0.7071 0.7071 -0.7071 720.9433 425.4206)"
            width="63.912"
            x="416.623"
            y="20.79"
          />
          <path
            d="M433.54,108.588l-30.129-30.13l-255.41,255.409c7.574,0.429,15.026,3.533,20.81,9.318c5.788,5.79,8.892,13.237,9.318,20.812L433.54,108.588z"
            fill={inner}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="26"
          />
          <circle
            cx="146.187"
            cy="365.813"
            fill={core}
            r="32"
            stroke={INK}
            strokeWidth="26"
          />
        </g>
      ) : null}

      {kind === "mic" ? (
        <g transform="rotate(35 24 24)">
          <path
            d="M13.5 19a10.5 10.5 0 0 0 21 0"
            fill="none"
            stroke={inner}
            strokeLinecap="round"
            strokeWidth="3.2"
          />
          <path
            d="M24 29.5v7.5"
            fill="none"
            stroke={inner}
            strokeLinecap="round"
            strokeWidth="3.2"
          />
          <rect
            fill={outer}
            height="19"
            rx="6"
            stroke={INK}
            strokeWidth="2.6"
            width="12"
            x="18"
            y="3.5"
          />
          <path
            d="M18.6 9.5h10.8M18.6 13.5h10.8"
            fill="none"
            stroke={INK}
            strokeWidth="2"
          />
          <rect
            fill={core}
            height="5.5"
            rx="2.2"
            stroke={INK}
            strokeWidth="2.6"
            width="15"
            x="16.5"
            y="37"
          />
        </g>
      ) : null}

      {kind === "cassette" ? (
        <>
          <rect
            fill={outer}
            height="27"
            rx="3.5"
            stroke={INK}
            strokeWidth="2.8"
            width="41"
            x="3.5"
            y="10.5"
          />
          <rect
            fill={PAPER}
            height="12.5"
            rx="2"
            stroke={INK}
            strokeWidth="2.2"
            width="30"
            x="9"
            y="15.5"
          />
          <circle
            cx="17"
            cy="21.8"
            fill={inner}
            r="3"
            stroke={INK}
            strokeWidth="2"
          />
          <circle
            cx="31"
            cy="21.8"
            fill={inner}
            r="3"
            stroke={INK}
            strokeWidth="2"
          />
          <path
            d="M12.5 37.5 15.5 30.5h17l3 7Z"
            fill={core}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
          <circle cx="18" cy="34" fill={INK} r="1.3" />
          <circle cx="30" cy="34" fill={INK} r="1.3" />
        </>
      ) : null}

      {kind === "vinyl" ? (
        <>
          <circle
            cx="24"
            cy="24"
            fill={INK}
            r="20.6"
            stroke={PAPER}
            strokeWidth="2.8"
          />
          <circle
            cx="24"
            cy="24"
            fill="none"
            opacity="0.6"
            r="16.4"
            stroke={outer}
            strokeWidth="1.4"
          />
          <circle
            cx="24"
            cy="24"
            fill="none"
            opacity="0.6"
            r="12.2"
            stroke={outer}
            strokeWidth="1.4"
          />
          <path
            d="M24 24 41.5 12.2A21 21 0 0 1 45 24Z"
            fill={PAPER}
            opacity="0.22"
          />
          <circle
            cx="24"
            cy="24"
            fill={inner}
            r="8.2"
            stroke={INK}
            strokeWidth="2.4"
          />
          <circle
            cx="24"
            cy="24"
            fill={core}
            r="2.6"
            stroke={INK}
            strokeWidth="1.8"
          />
        </>
      ) : null}

      {kind === "checker" ? (
        <g transform="rotate(-8 24 24)">
          <rect
            fill={outer}
            height="42"
            rx="4"
            stroke={INK}
            strokeWidth="2.8"
            width="42"
            x="3"
            y="3"
          />
          <rect fill={PAPER} height="36" width="36" x="6" y="6" />
          {CHECKER_CELLS.map(([column, row]) => (
            <rect
              fill={INK}
              height="9"
              key={`${column}-${row}`}
              width="9"
              x={6 + column * 9}
              y={6 + row * 9}
            />
          ))}
          <rect
            fill="none"
            height="36"
            stroke={INK}
            strokeWidth="2"
            width="36"
            x="6"
            y="6"
          />
        </g>
      ) : null}

      {kind === "cross" ? (
        <>
          <path
            d="M10 10l28 28M38 10 10 38"
            fill="none"
            stroke={INK}
            strokeLinecap="round"
            strokeWidth="9"
          />
          <path
            d="M10 10l28 28M38 10 10 38"
            fill="none"
            stroke={outer}
            strokeLinecap="round"
            strokeWidth="4.4"
          />
        </>
      ) : null}
    </svg>
  );
}
