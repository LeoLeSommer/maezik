"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { BeachBallGlyph, BeachPalmGlyph } from "./CardDecoration";
import {
  BEACH_ACCENTS,
  BEACH_PREVIEW_CARD,
  beachPreviewBackdrop,
} from "./palette";

export default function BeachPreview({ colors, mode }: ThemePreviewProps) {
  const card = BEACH_PREVIEW_CARD[mode];
  const accent = BEACH_ACCENTS[mode][0];

  return (
    <>
      <span
        aria-hidden
        className="theme-beach-preview-backdrop absolute inset-0"
        style={{
          backgroundColor: colors.background,
          backgroundImage: beachPreviewBackdrop(mode),
          backgroundPosition: "center",
          backgroundSize: "100% 100%",
        }}
      />

      <span
        aria-hidden
        className="theme-beach-preview-palm"
        style={{
          position: "absolute",
          left: "4%",
          bottom: "-6%",
          width: "26%",
          height: "58%",
          color: accent,
          opacity: mode === "dark" ? 0.2 : 0.14,
        }}
      >
        <BeachPalmGlyph />
      </span>

      <span
        aria-hidden
        className="theme-beach-preview-ball"
        style={{
          position: "absolute",
          right: "8%",
          top: "8%",
          width: "16%",
          height: "32%",
          color: accent,
          opacity: mode === "dark" ? 0.2 : 0.14,
        }}
      >
        <BeachBallGlyph />
      </span>

      <PreviewMockCard
        backgroundColor={card.surface}
        boxShadow={card.boxShadow}
        colors={colors}
      />
    </>
  );
}
