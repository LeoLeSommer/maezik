"use client";

import useTheme from "@/shared/hooks/useTheme";
import { useThemeUi } from "@/themes/themeUi";

export type ThemeCardDecorationProps = {
  accentIndex: number;
};

export default function ThemeCardDecoration({
  accentIndex,
}: ThemeCardDecorationProps) {
  const { colors, mode, themeId } = useTheme();
  const ui = useThemeUi(themeId);
  const Decoration = ui?.CardDecoration;

  if (!Decoration) {
    return null;
  }

  return (
    <Decoration
      accentIndex={accentIndex}
      colors={colors}
      mode={mode}
      themeId={themeId}
    />
  );
}
