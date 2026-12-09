import type { SVGProps } from "react";

import {
  HIPPIE_COLORS,
  HIPPIE_SCHEMES,
  type HippieScheme,
} from "@/shared/helpers/hippiePalette";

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

const TWELVE = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const FIVE = [0, 72, 144, 216, 288];
const SIX = [0, 60, 120, 180, 240, 300];
const RAINBOW_BANDS = [
  HIPPIE_COLORS.pink,
  HIPPIE_COLORS.orange,
  HIPPIE_COLORS.yellow,
  HIPPIE_COLORS.lime,
  HIPPIE_COLORS.teal,
];
const HEART_PATH =
  "M24 41.5C11 31.5 4.5 24 4.5 16c0-6.4 4.9-10.5 10.1-10.5 4 0 7.2 2.1 9.4 5.7 2.2-3.6 5.4-5.7 9.4-5.7 5.2 0 10.1 4.1 10.1 10.5 0 8-6.5 15.5-19.5 25.5Z";
const HEART_INNER = "translate(24 22.5) scale(0.55) translate(-24 -22.5)";
const PAISLEY_PATH =
  "M21 43.5C10.5 43.5 4 35.5 4 26.5 4 16.5 11 8 20 8c6.5 0 10.5 3.5 12 8.5 1.4 4.5 5.5 6 11 3-.5 8-4 15-9.5 19-3.5 3-8 5-12.5 5Z";
const PAISLEY_INNER = "translate(22.5 27) scale(0.58) translate(-22.5 -27)";
const PAISLEY_DOTS = [
  [8, 28],
  [7.8, 22],
  [11.4, 15.6],
  [17.4, 11.8],
  [36.4, 29.4],
];
const SEEDS = [
  [15.6, 23.4],
  [24, 25.4],
  [32.4, 23.4],
  [19.6, 30.6],
  [28.4, 30.6],
];

function spin(angle: number) {
  return `rotate(${angle} 24 24)`;
}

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

function rainbowArc(radius: number) {
  return `M${24 - radius} 34A${radius} ${radius} 0 0 1 ${24 + radius} 34`;
}

export default function HippieSymbolIcon({
  kind,
  palette,
  ...props
}: HippieSymbolProps) {
  const [outer, inner, core] = palette ?? DEFAULT_PALETTES[kind];

  return (
    <svg viewBox="0 0 48 48" {...props}>
      {kind === "daisy" ? (
        <>
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="12.4"
              fill={INK}
              key={`edge-${angle}`}
              rx="3.3"
              ry="7.6"
              stroke={INK}
              strokeWidth="4.4"
              transform={spin(angle)}
            />
          ))}
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="12.4"
              fill={outer}
              key={`petal-${angle}`}
              rx="3.3"
              ry="7.6"
              transform={spin(angle)}
            />
          ))}
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="17.6"
              fill={INK}
              key={`inner-edge-${angle}`}
              rx="2.2"
              ry="5"
              stroke={INK}
              strokeWidth="3.6"
              transform={spin(angle + 15)}
            />
          ))}
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="17.6"
              fill={inner}
              key={`inner-${angle}`}
              rx="2.2"
              ry="5"
              transform={spin(angle + 15)}
            />
          ))}
          <circle
            cx="24"
            cy="24"
            fill={core}
            r="4.4"
            stroke={INK}
            strokeWidth="2.2"
          />
        </>
      ) : null}

      {kind === "bloom" ? (
        <>
          {FIVE.map((angle) => (
            <circle
              cx="24"
              cy="13.8"
              fill={INK}
              key={`edge-${angle}`}
              r="8.4"
              stroke={INK}
              strokeWidth="4.6"
              transform={spin(angle)}
            />
          ))}
          {FIVE.map((angle) => (
            <circle
              cx="24"
              cy="13.8"
              fill={outer}
              key={`petal-${angle}`}
              r="8.4"
              transform={spin(angle)}
            />
          ))}
          {FIVE.map((angle) => (
            <circle
              cx="24"
              cy="18.2"
              fill={INK}
              key={`inner-edge-${angle}`}
              r="4.8"
              stroke={INK}
              strokeWidth="3.6"
              transform={spin(angle + 36)}
            />
          ))}
          {FIVE.map((angle) => (
            <circle
              cx="24"
              cy="18.2"
              fill={inner}
              key={`inner-${angle}`}
              r="4.8"
              transform={spin(angle + 36)}
            />
          ))}
          <circle
            cx="24"
            cy="24"
            fill={core}
            r="4.6"
            stroke={INK}
            strokeWidth="2.2"
          />
        </>
      ) : null}

      {kind === "peaceflower" ? (
        <>
          {SIX.map((angle) => (
            <ellipse
              cx="24"
              cy="12.6"
              fill={INK}
              key={`edge-${angle}`}
              rx="5.6"
              ry="7.6"
              stroke={INK}
              strokeWidth="4.4"
              transform={spin(angle)}
            />
          ))}
          {SIX.map((angle) => (
            <ellipse
              cx="24"
              cy="12.6"
              fill={outer}
              key={`petal-${angle}`}
              rx="5.6"
              ry="7.6"
              transform={spin(angle)}
            />
          ))}
          <circle
            cx="24"
            cy="24"
            fill={inner}
            r="8.8"
            stroke={INK}
            strokeWidth="2.4"
          />
          <path
            d="M24 15.4V32.6M24 24l-6.1 6.1M24 24l6.1 6.1"
            fill="none"
            stroke={INK}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </>
      ) : null}

      {kind === "peace" ? (
        <>
          <circle
            cx="24"
            cy="24"
            fill={outer}
            r="20.6"
            stroke={INK}
            strokeWidth="2.6"
          />
          <circle cx="24" cy="24" fill={INK} r="14.6" />
          <path
            d="M24 9.4V38.6M24 24l-10.3 10.3M24 24l10.3 10.3"
            fill="none"
            stroke={inner}
            strokeWidth="3.4"
          />
        </>
      ) : null}

      {kind === "smiley" ? (
        <>
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="11.4"
              fill={INK}
              key={`edge-${angle}`}
              rx="4.4"
              ry="6.4"
              stroke={INK}
              strokeWidth="4.4"
              transform={spin(angle)}
            />
          ))}
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="11.4"
              fill={outer}
              key={`petal-${angle}`}
              rx="4.4"
              ry="6.4"
              transform={spin(angle)}
            />
          ))}
          <circle
            cx="24"
            cy="24"
            fill={inner}
            r="12.6"
            stroke={INK}
            strokeWidth="2.4"
          />
          <ellipse cx="19" cy="21.2" fill={INK} rx="1.6" ry="2.2" />
          <ellipse cx="29" cy="21.2" fill={INK} rx="1.6" ry="2.2" />
          <circle cx="15.4" cy="25.8" fill={core} r="1.9" />
          <circle cx="32.6" cy="25.8" fill={core} r="1.9" />
          <path
            d="M17.4 26.6c1.8 4.2 11.4 4.2 13.2 0"
            fill="none"
            stroke={INK}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </>
      ) : null}

      {kind === "star" ? (
        <>
          <polygon
            fill={outer}
            points={starPoints(20.6, 9.4, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <polygon
            fill={inner}
            points={starPoints(13.4, 6.2, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
          <polygon
            fill={core}
            points={starPoints(6.8, 3.2, 5)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </>
      ) : null}

      {kind === "heart" ? (
        <>
          <path
            d={HEART_PATH}
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <path
            d={HEART_PATH}
            fill={inner}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="4"
            transform={HEART_INNER}
          />
          <circle
            cx="24"
            cy="21.5"
            fill={core}
            r="3"
            stroke={INK}
            strokeWidth="2"
          />
          <path
            d="M11.6 15.4c0-3 2.2-5 5-5"
            fill="none"
            stroke={CREAM}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </>
      ) : null}

      {kind === "paisley" ? (
        <>
          <path
            d={PAISLEY_PATH}
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <path
            d={PAISLEY_PATH}
            fill={inner}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="4"
            transform={PAISLEY_INNER}
          />
          <circle
            cx="21.5"
            cy="27.5"
            fill={core}
            r="3.6"
            stroke={INK}
            strokeWidth="2"
          />
          {PAISLEY_DOTS.map(([cx, cy]) => (
            <circle cx={cx} cy={cy} fill={CREAM} key={`${cx}-${cy}`} r="1.4" />
          ))}
        </>
      ) : null}

      {kind === "sun" ? (
        <>
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="8.4"
              fill={INK}
              key={`edge-${angle}`}
              rx="2.7"
              ry="5.4"
              stroke={INK}
              strokeWidth="4.4"
              transform={spin(angle)}
            />
          ))}
          {TWELVE.map((angle) => (
            <ellipse
              cx="24"
              cy="8.4"
              fill={outer}
              key={`ray-${angle}`}
              rx="2.7"
              ry="5.4"
              transform={spin(angle)}
            />
          ))}
          <circle
            cx="24"
            cy="24"
            fill={inner}
            r="10.4"
            stroke={INK}
            strokeWidth="2.4"
          />
          <circle
            cx="24"
            cy="24"
            fill={core}
            r="5"
            stroke={INK}
            strokeWidth="2.2"
          />
        </>
      ) : null}

      {kind === "rainbow" ? (
        <>
          {RAINBOW_BANDS.map((color, index) => {
            const radius = 19.8 - index * 4.4;

            return (
              <g key={color}>
                <path
                  d={rainbowArc(radius)}
                  fill="none"
                  stroke={INK}
                  strokeWidth="6.8"
                />
                <path
                  d={rainbowArc(radius)}
                  fill="none"
                  stroke={color}
                  strokeWidth="4.4"
                />
              </g>
            );
          })}
          <path d="M0.8 34H47.2" stroke={INK} strokeWidth="2.4" />
        </>
      ) : null}

      {kind === "burst" ? (
        <>
          <polygon
            fill={outer}
            points={starPoints(21.4, 14, 14)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <polygon
            fill={inner}
            points={starPoints(13.6, 8.4, 14, -90 + 180 / 14)}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
          <circle
            cx="24"
            cy="24"
            fill={core}
            r="4.8"
            stroke={INK}
            strokeWidth="2.2"
          />
        </>
      ) : null}

      {kind === "watermelon" ? (
        <>
          <path
            d="M3 17A21 21 0 0 0 45 17Z"
            fill={HIPPIE_COLORS.lime}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
          <path
            d="M7.6 17A16.4 16.4 0 0 0 40.4 17Z"
            fill={outer}
            stroke={INK}
            strokeLinejoin="round"
            strokeWidth="2"
          />
          {SEEDS.map(([cx, cy]) => (
            <ellipse
              cx={cx}
              cy={cy}
              fill={INK}
              key={`${cx}-${cy}`}
              rx="1.2"
              ry="1.9"
              transform={`rotate(${cx < 24 ? 24 : cx > 24 ? -24 : 0} ${cx} ${cy})`}
            />
          ))}
        </>
      ) : null}
    </svg>
  );
}
