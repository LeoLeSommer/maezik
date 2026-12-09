"use client";

import { Palette, Snowflake, Sparkles } from "lucide-react";
import type { ComponentType, CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import AnarchyIcon from "@/shared/components/AnarchyIcon";
import PeaceIcon from "@/shared/components/PeaceIcon";
import { Button } from "@/shared/components/ui/button";
import type { AmbienceId } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeButtonProps = {
  onPress: () => void;
};

type ThemeIcon = ComponentType<{
  className?: string;
  style?: CSSProperties;
}>;

const AMBIENCE_ICONS = {
  snow: Snowflake,
  stars: Sparkles,
  glitch: AnarchyIcon,
  petals: PeaceIcon,
} satisfies Record<AmbienceId, ThemeIcon>;

export default function ThemeButton({ onPress }: ThemeButtonProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const Icon = theme.ambience ? AMBIENCE_ICONS[theme.ambience] : Palette;

  return (
    <Button
      aria-label={t("theme.open")}
      className="theme-button pointer-events-auto h-12 w-12 rounded-full shadow-lg"
      onClick={onPress}
      size="icon"
      type="button"
      variant="outline"
    >
      <Icon className="size-5" />
    </Button>
  );
}
