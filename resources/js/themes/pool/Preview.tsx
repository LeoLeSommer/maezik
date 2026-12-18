"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { POOL_PREVIEW_BACKDROP, POOL_PREVIEW_CARD } from "./palette";

export default function PoolPreview({ colors, mode }: ThemePreviewProps) {
  const card = POOL_PREVIEW_CARD[mode];

  return (
    <>
      <span
        aria-hidden
        className="theme-pool-preview-backdrop absolute inset-0"
        style={{
          backgroundColor: colors.background,
          backgroundImage: `url(${POOL_PREVIEW_BACKDROP[mode]})`,
          backgroundPosition: "center",
          backgroundSize: "cover",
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
