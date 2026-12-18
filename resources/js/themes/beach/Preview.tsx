"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { BEACH_PREVIEW_CARD, beachPreviewBackdrop } from "./palette";

export default function BeachPreview({ colors, mode }: ThemePreviewProps) {
  const card = BEACH_PREVIEW_CARD[mode];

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

      <PreviewMockCard
        backgroundColor={card.surface}
        boxShadow={card.boxShadow}
        colors={colors}
      />
    </>
  );
}
