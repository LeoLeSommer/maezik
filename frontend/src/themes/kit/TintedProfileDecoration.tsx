"use client";

import type { ThemeProfileDecorationProps } from "@/themes/themeUiTypes";

export type TintedProfileDecorationProps = ThemeProfileDecorationProps & {
  textureClassName: string;
};

export default function TintedProfileDecoration({
  colors,
  textureClassName,
}: TintedProfileDecorationProps) {
  return (
    <span
      aria-hidden
      className={textureClassName}
      style={{ color: colors.primary }}
    />
  );
}
