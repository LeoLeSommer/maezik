"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

import {
  SAKURA_PETAL_COLORS,
  SAKURA_POSTER,
  SAKURA_PREVIEW,
  SAKURA_VEIL,
} from "./palette";

const PREVIEW_PETALS = [
  {
    left: "10%",
    top: "16%",
    size: 8,
    color: SAKURA_PETAL_COLORS[0],
    tilt: -24,
  },
  { left: "26%", top: "64%", size: 6, color: SAKURA_PETAL_COLORS[1], tilt: 18 },
  { left: "48%", top: "24%", size: 7, color: SAKURA_PETAL_COLORS[2], tilt: 42 },
  {
    left: "63%",
    top: "72%",
    size: 5,
    color: SAKURA_PETAL_COLORS[3],
    tilt: -12,
  },
  { left: "78%", top: "32%", size: 6, color: SAKURA_PETAL_COLORS[4], tilt: 64 },
  {
    left: "90%",
    top: "58%",
    size: 5,
    color: SAKURA_PETAL_COLORS[5],
    tilt: -38,
  },
] as const;

export default function SakuraPreview({ colors }: ThemePreviewProps) {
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
          backgroundImage: `url(${SAKURA_POSTER})`,
          backgroundPosition: SAKURA_PREVIEW.backgroundPosition,
          backgroundSize: "cover",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundImage: SAKURA_VEIL }}
      />
      {PREVIEW_PETALS.map((petal, index) => (
        <span
          aria-hidden
          className="theme-sakura-preview-petal"
          key={index}
          style={{
            position: "absolute",
            left: petal.left,
            top: petal.top,
            width: `${petal.size}px`,
            height: `${(petal.size * 0.62).toFixed(1)}px`,
            borderRadius: "5% 80% 10% 80%",
            background: `linear-gradient(135deg, #FFF3F7 0%, ${petal.color} 78%)`,
            opacity: 0.9,
            transform: `rotate(${petal.tilt}deg)`,
          }}
        />
      ))}

      <PreviewMockCard
        backgroundColor={SAKURA_PREVIEW.cardBackground}
        backgroundImage={SAKURA_PREVIEW.cardPaper}
        backgroundPosition={SAKURA_PREVIEW.cardPaperPosition}
        backgroundSize={SAKURA_PREVIEW.cardPaperSize}
        boxShadow={SAKURA_PREVIEW.cardShadow}
        colors={colors}
      />
    </>
  );
}
