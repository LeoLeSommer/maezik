"use client";

import type { ThemeColors } from "@/themes/themeTypes";

export type PreviewMockCardProps = {
  colors: ThemeColors;
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundPosition?: string;
  backgroundSize?: string;
  boxShadow?: string;
  textureClassName?: string;
  textureColor?: string;
  typeSpecimen?: boolean;
};

export default function PreviewMockCard({
  colors,
  backgroundColor,
  backgroundImage,
  backgroundPosition,
  backgroundSize,
  boxShadow,
  textureClassName,
  textureColor,
  typeSpecimen = false,
}: PreviewMockCardProps) {
  return (
    <span className="relative z-10 my-auto flex w-full flex-col gap-2">
      <span
        className="relative flex items-center gap-2 overflow-hidden rounded-xl p-2.5 shadow-sm"
        style={{
          backgroundColor: backgroundColor ?? colors.card,
          backgroundImage,
          backgroundPosition,
          backgroundSize,
          boxShadow,
        }}
      >
        {textureClassName ? (
          <span
            aria-hidden
            className={`${textureClassName} z-0`}
            style={{ color: textureColor }}
          />
        ) : null}

        <span
          className="relative z-10 h-5 w-5 shrink-0 rounded-full"
          style={{ backgroundColor: colors.primary }}
        />

        <span className="relative z-10 flex flex-1 flex-col gap-1">
          <span
            className="h-1.5 w-3/4 rounded-full opacity-80"
            style={{ backgroundColor: colors.foreground }}
          />
          <span
            className="h-1.5 w-1/2 rounded-full opacity-60"
            style={{ backgroundColor: colors.mutedForeground }}
          />
        </span>
      </span>

      {typeSpecimen ? (
        <span
          className="text-right text-xs font-semibold"
          style={{ color: colors.foreground }}
        >
          Aa
        </span>
      ) : null}
    </span>
  );
}
