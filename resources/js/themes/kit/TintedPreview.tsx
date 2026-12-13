"use client";

import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import { tintBackdrop } from "./backdrop";
import PreviewMockCard from "./PreviewMockCard";

export type TintedPreviewProps = ThemePreviewProps & {
  previewTexture: string;
  profileTexture: string;
};

export default function TintedPreview({
  colors,
  previewTexture,
  profileTexture,
}: TintedPreviewProps) {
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
      <span
        aria-hidden
        className={previewTexture}
        style={{ color: colors.primary }}
      />

      <PreviewMockCard
        colors={colors}
        textureClassName={profileTexture}
        textureColor={colors.primary}
      />
    </>
  );
}
