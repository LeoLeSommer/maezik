"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { PREVIEW_BUBBLE_COUNT } from "./bubbles";
import PoolBubbles from "./Bubbles";
import {
  POOL_ACCENTS,
  POOL_PREVIEW_CARD,
  poolPreviewBackdrop,
} from "./palette";

export default function PoolPreview({ colors, mode }: ThemePreviewProps) {
  const card = POOL_PREVIEW_CARD[mode];
  const accent = POOL_ACCENTS[mode][0];

  return (
    <>
      <span
        aria-hidden
        className="theme-pool-preview-backdrop absolute inset-0"
        style={{
          backgroundColor: colors.background,
          backgroundImage: poolPreviewBackdrop(mode),
        }}
      />

      <PoolBubbles
        accent={accent}
        className="theme-pool-preview-bubbles"
        count={PREVIEW_BUBBLE_COUNT}
      />

      <PreviewMockCard
        backgroundColor={card.surface}
        boxShadow={card.boxShadow}
        colors={colors}
      />
    </>
  );
}
