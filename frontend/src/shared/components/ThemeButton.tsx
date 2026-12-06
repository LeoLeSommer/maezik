"use client";

import { Palette } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/ui/button";

export type ThemeButtonProps = {
  onPress: () => void;
};

export default function ThemeButton({ onPress }: ThemeButtonProps) {
  const { t } = useTranslation();

  return (
    <Button
      aria-label={t("theme.open")}
      className="pointer-events-auto h-12 w-12 rounded-full shadow-lg"
      onClick={onPress}
      size="icon"
      type="button"
      variant="outline"
    >
      <Palette className="size-5" />
    </Button>
  );
}
