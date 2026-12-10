"use client";

import {
  Check,
  Monitor,
  Pencil,
  SlidersHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { GRID_BREAKPOINT } from "@/features/home/helpers/gridLayout";
import ButtonGroup from "@/shared/components/ButtonGroup";
import ThemeCard from "@/shared/components/ThemeCard";
import TintSwatch from "@/shared/components/TintSwatch";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import { THEMES, TINTS } from "@/shared/helpers/themeTokens";
import useDevicePreview from "@/shared/hooks/useDevicePreview";
import useTheme from "@/shared/hooks/useTheme";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

export const SETTINGS_PANEL_WIDTH = 360;

export type SettingsPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: boolean;
  onToggleEditing: () => void;
  editingDisabled: boolean;
};

export default function SettingsPanel({
  open,
  onOpenChange,
  editing,
  onToggleEditing,
  editingDisabled,
}: SettingsPanelProps) {
  const { t } = useTranslation();
  const { theme, themeId, tints, setThemeId, setTint } = useTheme();
  const viewportWidth = useViewportWidth();
  const { mobilePreview, setMobilePreview } = useDevicePreview();
  const showDeviceControl = viewportWidth >= GRID_BREAKPOINT;
  const editLabel = t(editing ? "home.exitEditMode" : "home.enterEditMode");

  return (
    <div className="settings-panel">
      {open ? null : (
        <div className="fixed top-1/2 right-0 z-40 -translate-y-1/2">
          <Button
            aria-label={t("settings.open")}
            className="h-12 w-12 rounded-r-none border-r-0 shadow-lg"
            onClick={() => onOpenChange(true)}
            size="icon"
            type="button"
            variant="outline"
          >
            <SlidersHorizontal className="size-5" />
          </Button>
        </div>
      )}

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
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-foreground">
                {t("settings.mode")}
              </h2>

              <Button
                aria-pressed={editing}
                className="h-11 w-full"
                disabled={editingDisabled}
                onClick={onToggleEditing}
                type="button"
                variant={editing ? "default" : "outline"}
              >
                {editing ? <Check /> : <Pencil />}
                <span className="text-sm font-semibold">{editLabel}</span>
              </Button>
            </section>

            <Separator />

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

              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((entry) => (
                  <ThemeCard
                    key={entry.id}
                    onPress={() => setThemeId(entry.id)}
                    selected={entry.id === themeId}
                    theme={entry}
                    tintId={tints[entry.id]}
                  />
                ))}
              </div>
            </section>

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
          </div>
        </aside>
      ) : null}
    </div>
  );
}
