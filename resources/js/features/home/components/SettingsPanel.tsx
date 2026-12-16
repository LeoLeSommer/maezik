"use client";

import { router } from "@inertiajs/react";
import {
  Check,
  LogOut,
  Monitor,
  Moon,
  Palette,
  Pencil,
  Smartphone,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import WallpaperPicker from "@/features/home/components/WallpaperPicker";
import { GRID_BREAKPOINT } from "@/features/home/helpers/gridLayout";
import ButtonGroup from "@/shared/components/ButtonGroup";
import ThemePickerCard from "@/shared/components/theme/ThemePickerCard";
import TintSwatch from "@/shared/components/theme/TintSwatch";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import useDevicePreview from "@/shared/hooks/useDevicePreview";
import useAuth from "@/shared/hooks/useAuth";
import useTheme from "@/shared/hooks/useTheme";
import useViewportWidth from "@/shared/hooks/useViewportWidth";
import { THEMES, TINTS } from "@/themes/themeTokens";
import { preloadThemeUis } from "@/themes/themeUi";

export const SETTINGS_PANEL_WIDTH = 360;

const FAB_GAP = 24;
const FAB_PANEL_CLEARANCE = 200;

export type SettingsPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toggleDisabled: boolean;
};

export default function SettingsPanel({
  open,
  onOpenChange,
  toggleDisabled,
}: SettingsPanelProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { theme, themeId, tints, preferredMode, setThemeId, setMode, setTint } =
    useTheme();
  const viewportWidth = useViewportWidth();
  const { mobilePreview, setMobilePreview } = useDevicePreview();
  const showDeviceControl = viewportWidth >= GRID_BREAKPOINT;
  const showToggle =
    !open || viewportWidth >= SETTINGS_PANEL_WIDTH + FAB_PANEL_CLEARANCE;
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    if (open) {
      preloadThemeUis();
    }
  }, [open]);

  return (
    <div className="settings-panel chrome-neutral">
      {showToggle ? (
        <div
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50"
          style={{ right: open ? SETTINGS_PANEL_WIDTH + FAB_GAP : FAB_GAP }}
        >
          <Button
            aria-pressed={open}
            className="h-12 gap-2 rounded-full px-5 shadow-lg"
            disabled={toggleDisabled}
            onClick={() => onOpenChange(!open)}
            type="button"
          >
            {open ? (
              <Check className="size-4" />
            ) : (
              <Pencil className="size-4" />
            )}
            <span className="text-sm font-semibold">
              {t(open ? "home.exitEditMode" : "home.enterEditMode")}
            </span>
          </Button>
        </div>
      ) : null}

      {open ? (
        <aside
          aria-label={t("settings.title")}
          className="settings-panel-aside fixed inset-y-0 right-0 z-40 flex max-w-full flex-col border-l border-border bg-card text-card-foreground shadow-xl"
          id="settings-panel"
          style={{ width: SETTINGS_PANEL_WIDTH }}
        >
          <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4">
            <p className="text-base font-medium text-foreground">
              {t("settings.title")}
            </p>

            <Button
              aria-label={t("settings.close")}
              onClick={() => onOpenChange(false)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X />
            </Button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pb-8">
            {showDeviceControl ? (
              <>
                <section className="flex flex-col gap-3">
                  <h2 className="text-sm font-semibold text-foreground">
                    {t("settings.device")}
                  </h2>

                  <ButtonGroup
                    ariaLabel={t("settings.device")}
                    onChange={(next) => setMobilePreview(next === "mobile")}
                    options={[
                      {
                        value: "desktop",
                        label: t("settings.deviceDesktop"),
                        icon: <Monitor />,
                      },
                      {
                        value: "mobile",
                        label: t("settings.deviceMobile"),
                        icon: <Smartphone />,
                      },
                    ]}
                    value={mobilePreview ? "mobile" : "desktop"}
                  />

                  <p className="text-xs leading-4 text-muted-foreground">
                    {t("settings.deviceHint")}
                  </p>
                </section>

                <Separator />
              </>
            ) : null}

            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-foreground">
                {t("theme.title")}
              </h2>

              <ThemePickerCard
                mode={preferredMode}
                onPress={() => setGalleryOpen(true)}
                selected
                theme={theme}
                tintId={tints[themeId]}
              />

              <Button
                aria-label={t("settings.changeTheme")}
                className="w-full"
                onClick={() => setGalleryOpen(true)}
                type="button"
                variant="outline"
              >
                <Palette />
                {t("settings.changeTheme")}
              </Button>
            </section>

            {theme.mode === null ? (
              <section className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold text-foreground">
                  {t("theme.modeLabel")}
                </h2>

                <ButtonGroup
                  ariaLabel={t("theme.modeLabel")}
                  onChange={setMode}
                  options={[
                    {
                      value: "light",
                      label: t("theme.modeLight"),
                      icon: <Sun />,
                    },
                    {
                      value: "dark",
                      label: t("theme.modeDark"),
                      icon: <Moon />,
                    },
                  ]}
                  value={preferredMode}
                />
              </section>
            ) : null}

            {theme.tint ? (
              <section className="flex flex-col gap-3">
                <p className="text-sm font-semibold text-foreground">
                  {t("theme.tintLabel")}{" "}
                  <span className="font-normal text-muted-foreground">
                    — {t(theme.labelKey)}
                  </span>
                </p>

                <div className="flex flex-wrap justify-between gap-y-3">
                  {TINTS.map((tint) => (
                    <TintSwatch
                      key={tint.id}
                      onPress={() => setTint(tint.id)}
                      selected={tint.id === tints[themeId]}
                      tintId={tint.id}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {theme.wallpaper ? <WallpaperPicker /> : null}
          </div>

          {user ? (
            <footer className="flex shrink-0 flex-col gap-3 border-t border-border px-5 py-4">
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
              </p>

              <Button
                className="w-full"
                onClick={() => router.post("/logout")}
                type="button"
                variant="outline"
              >
                <LogOut />
                {t("settings.signOut")}
              </Button>
            </footer>
          ) : null}
        </aside>
      ) : null}

      <Sheet open={galleryOpen} onOpenChange={setGalleryOpen}>
        <SheetContent
          className="max-h-[90dvh] overflow-y-auto px-5 pb-8 pt-4"
          side="bottom"
        >
          <SheetHeader>
            <SheetTitle>{t("settings.themeGalleryTitle")}</SheetTitle>
          </SheetHeader>

          <div className="grid grid-cols-2 gap-3">
            {THEMES.map((entry) => (
              <ThemePickerCard
                key={entry.id}
                mode={preferredMode}
                onPress={() => {
                  setThemeId(entry.id);
                  setGalleryOpen(false);
                }}
                selected={entry.id === themeId}
                theme={entry}
                tintId={tints[entry.id]}
              />
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
