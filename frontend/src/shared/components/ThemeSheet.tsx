"use client";

import { useTranslation } from "react-i18next";

import ThemeModeCard from "@/shared/components/ThemeModeCard";
import TintSwatch from "@/shared/components/TintSwatch";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { THEMES, TINTS } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export default function ThemeSheet({ visible, onClose }: ThemeSheetProps) {
  const { t } = useTranslation();
  const { mode, tintId, tints, setMode, setTint } = useTheme();

  return (
    <Sheet
      open={visible}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <SheetContent
        className="max-h-[90dvh] overflow-y-auto px-5 pb-8 pt-4"
        showCloseButton={false}
        side="bottom"
      >
        <SheetHeader>
          <SheetTitle>{t("theme.title")}</SheetTitle>
          <SheetDescription>{t("theme.subtitle")}</SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((theme) => (
            <ThemeModeCard
              key={theme.id}
              mode={theme.mode}
              onPress={() => setMode(theme.mode)}
              selected={mode === theme.mode}
              tintId={tints[theme.mode]}
            />
          ))}
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("theme.tintLabel")}{" "}
            <span className="font-normal text-muted-foreground">
              — {t(mode === "dark" ? "theme.modeDark" : "theme.modeLight")}
            </span>
          </p>

          <div className="mt-3 flex flex-wrap justify-between gap-y-3">
            {TINTS.map((tint) => (
              <TintSwatch
                key={tint.id}
                onPress={() => setTint(tint.id)}
                selected={tint.id === tintId}
                tintId={tint.id}
              />
            ))}
          </div>
        </div>

        <SheetFooter>
          <Button onClick={onClose} type="button" variant="outline">
            {t("theme.close")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
