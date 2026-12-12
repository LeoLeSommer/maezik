"use client";

import { tintBackdrop } from "@/themes/kit/backdrop";
import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

export default function BasicPreview({ colors }: ThemePreviewProps) {
  return (
    <>
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundColor: colors.background,
          backgroundImage: tintBackdrop(colors),
        }}
      />

      <PreviewMockCard colors={colors} typeSpecimen />
    </>
  );
}
