"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { GLASS, PREVIEW_BACKDROP, previewTintFilter } from "./palette";

export default function AquarellePreview({ colors, mode }: ThemePreviewProps) {
  const glass = mode === "dark" ? GLASS.dark : GLASS.light;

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
          backgroundImage: `url(${PREVIEW_BACKDROP[mode]})`,
          backgroundPosition: "center",
          backgroundSize: "cover",
          filter: previewTintFilter(colors, mode),
        }}
      />

      <PreviewMockCard
        backgroundColor={glass.surface}
        boxShadow={`${glass.shadow}, 0 0 0 1px ${glass.edge}`}
        colors={colors}
      />
    </>
  );
}
