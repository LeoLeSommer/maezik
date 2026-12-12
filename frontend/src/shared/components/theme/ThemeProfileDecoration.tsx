"use client";

import useTheme from "@/shared/hooks/useTheme";
import { useThemeUi } from "@/themes/themeUi";

export default function ThemeProfileDecoration() {
  const { colors, mode, themeId } = useTheme();
  const ui = useThemeUi(themeId);
  const Decoration = ui?.ProfileDecoration;

  if (!Decoration) {
    return null;
  }

  return <Decoration colors={colors} mode={mode} themeId={themeId} />;
}
