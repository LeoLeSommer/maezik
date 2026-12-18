"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { CLOUD_POSTER, CLOUD_PREVIEW, CLOUD_VEIL } from "./palette";

export default function CloudPreview({ colors }: ThemePreviewProps) {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundColor: colors.background }}
      />
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${CLOUD_POSTER})`,
          backgroundPosition: CLOUD_PREVIEW.backgroundPosition,
          backgroundSize: "cover",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundImage: CLOUD_VEIL }}
      />

      <PreviewMockCard
        backgroundColor={CLOUD_PREVIEW.cardBackground}
        boxShadow={CLOUD_PREVIEW.cardShadow}
        colors={colors}
      />
    </>
  );
}
