"use client";

import type { ThemeCardDecorationProps } from "@/themes/themeUiTypes";

import { SAKURA_BRANCH_CARD } from "./palette";

export default function SakuraCardDecoration({
  accentIndex,
}: ThemeCardDecorationProps) {
  const variant = accentIndex % 3;

  return (
    <span
      aria-hidden
      className={`theme-sakura-deco theme-sakura-card-deco theme-sakura-card-deco-${variant}`}
    >
      <img alt="" src={SAKURA_BRANCH_CARD} />
    </span>
  );
}
