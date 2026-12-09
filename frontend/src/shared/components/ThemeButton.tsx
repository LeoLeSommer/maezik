"use client";

import { Flower2, Palette, Snowflake, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/ui/button";
import type { AmbienceId } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeButtonProps = {
  onPress: () => void;
};

const AMBIENCE_ICONS = {
  snow: Snowflake,
  stars: Sparkles,
  glitch: Zap,
  petals: Flower2,
} satisfies Record<AmbienceId, typeof Palette>;

export default function ThemeButton({ onPress }: ThemeButtonProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const Icon = theme.ambience ? AMBIENCE_ICONS[theme.ambience] : Palette;

  return (
    <Button
      aria-label={t("theme.open")}
      className="pointer-events-auto h-12 w-12 rounded-full shadow-lg"
      onClick={onPress}
      size="icon"
      type="button"
      variant="outline"
    >
      <Icon className="size-5" />
    </Button>
  );
}
