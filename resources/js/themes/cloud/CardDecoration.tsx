"use client";

import type { ThemeCardDecorationProps } from "@/themes/themeUiTypes";

import { cardWisps } from "./wisps";

export default function CloudCardDecoration({
  accentIndex,
}: ThemeCardDecorationProps) {
  return (
    <span aria-hidden className="theme-cloud-deco">
      {cardWisps(accentIndex).map((wisp, index) => (
        <span
          className="theme-cloud-wisp"
          key={index}
          style={{
            left: wisp.left,
            top: wisp.top,
            width: wisp.width,
            height: wisp.height,
            animationDirection: wisp.direction,
            animationDuration: wisp.duration,
            animationDelay: wisp.delay,
          }}
        />
      ))}
    </span>
  );
}
