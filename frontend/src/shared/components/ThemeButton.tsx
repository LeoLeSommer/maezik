"use client";

import { Palette, Snowflake, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/ui/button";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeButtonProps = {
  onPress: () => void;
};

export default function ThemeButton({ onPress }: ThemeButtonProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const Icon =
    theme.ambience === "snow"
      ? Snowflake
      : theme.ambience === "stars"
        ? Sparkles
        : Palette;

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
