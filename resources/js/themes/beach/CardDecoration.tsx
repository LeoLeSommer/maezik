"use client";

import type { ThemeCardDecorationProps } from "@/themes/themeUiTypes";

type Placement = {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  width: string;
  height: string;
  transform?: string;
};

const COMPOSITIONS: readonly { palm: Placement; ball: Placement }[] = [
  // 0: palm bottom-left + ball top-right
  {
    palm: { left: "-6%", bottom: "-8%", width: "54%", height: "88%" },
    ball: { right: "8%", top: "10%", width: "34%", height: "34%" },
  },
  // 1: palm bottom-right + ball top-left
  {
    palm: {
      right: "-6%",
      bottom: "-8%",
      width: "54%",
      height: "88%",
      transform: "scaleX(-1)",
    },
    ball: { left: "8%", top: "10%", width: "34%", height: "34%" },
  },
  // 2: palm spans bottom-left + ball bottom-right
  {
    palm: { left: "-4%", bottom: "-10%", width: "62%", height: "96%" },
    ball: { right: "6%", bottom: "8%", width: "36%", height: "36%" },
  },
];

export function BeachPalmGlyph() {
  return (
    <svg
      aria-hidden
      focusable="false"
      style={{ display: "block", height: "100%", width: "100%" }}
      viewBox="0 0 100 100"
    >
      <path
        d="M44 100 C46 78 42 58 50 34 C52 26 56 18 60 12 L65 15 C61 22 58 30 57 40 C53 60 58 80 60 100 Z"
        fill="currentColor"
      />
      <path
        d="M62 15 C48 2 28 2 14 13 C30 10 47 12 58 21 Z"
        fill="currentColor"
      />
      <path
        d="M62 15 C76 2 92 4 99 15 C87 12 74 14 66 22 Z"
        fill="currentColor"
      />
      <path
        d="M62 17 C52 6 42 8 34 18 C44 12 53 14 59 23 Z"
        fill="currentColor"
      />
      <path
        d="M64 17 C74 6 86 8 94 18 C84 12 74 14 68 23 Z"
        fill="currentColor"
      />
      <path
        d="M61 19 C59 34 65 45 72 56 C66 41 61 31 64 19 Z"
        fill="currentColor"
      />
      <circle cx="58" cy="22" fill="currentColor" r="4" />
    </svg>
  );
}

export function BeachBallGlyph() {
  return (
    <svg
      aria-hidden
      focusable="false"
      style={{ display: "block", height: "100%", width: "100%" }}
      viewBox="0 0 64 64"
    >
      <circle
        cx="32"
        cy="32"
        fill="none"
        r="26"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d="M32 6 C18 22 18 42 32 58"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path
        d="M32 6 C46 22 46 42 32 58"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      />
      <path d="M6 32 H58" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

export default function BeachCardDecoration({
  accentIndex,
}: ThemeCardDecorationProps) {
  const composition =
    COMPOSITIONS[
      ((accentIndex % COMPOSITIONS.length) + COMPOSITIONS.length) %
        COMPOSITIONS.length
    ];

  return (
    <span
      aria-hidden
      className="beach-card-decoration pointer-events-none absolute inset-0"
    >
      <span
        className="beach-card-decoration-palm"
        style={{
          position: "absolute",
          display: "block",
          ...composition.palm,
        }}
      >
        <BeachPalmGlyph />
      </span>
      <span
        className="beach-card-decoration-ball"
        style={{
          position: "absolute",
          display: "block",
          ...composition.ball,
        }}
      >
        <BeachBallGlyph />
      </span>
    </span>
  );
}
