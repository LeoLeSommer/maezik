"use client";

import { BatteryFull, Signal, Wifi } from "lucide-react";
import { useTranslation } from "react-i18next";

import ThemeBackdrop from "@/shared/components/ThemeBackdrop";
import ThemeWallpaper from "@/shared/components/ThemeWallpaper";
import useReducedMotion from "@/shared/hooks/useReducedMotion";
import useViewportHeight from "@/shared/hooks/useViewportHeight";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

export const PHONE_SCREEN_WIDTH = 390;
export const PHONE_SCREEN_HEIGHT = 844;
export const DEVICE_FRAME_EXIT_MS = 220;

const PHONE_BEZEL = 10;
const STAGE_GUTTER = 24;

export type DevicePreviewFrameProps = {
  active: boolean;
  reservedWidth?: number;
  children: React.ReactNode;
};

export default function DevicePreviewFrame({
  active,
  reservedWidth = 0,
  children,
}: DevicePreviewFrameProps) {
  const { t } = useTranslation();
  const viewportWidth = useViewportWidth();
  const viewportHeight = useViewportHeight();
  const reducedMotion = useReducedMotion();
  const frameWidth = PHONE_SCREEN_WIDTH + PHONE_BEZEL * 2;
  const frameHeight = PHONE_SCREEN_HEIGHT + PHONE_BEZEL * 2;
  const availableWidth = viewportWidth - reservedWidth - STAGE_GUTTER * 2;
  const availableHeight = viewportHeight - STAGE_GUTTER * 2;
  const phoneScale = Math.max(
    0.4,
    Math.min(1, availableWidth / frameWidth, availableHeight / frameHeight),
  );

  return (
    <div
      aria-label={t("settings.mobilePreview")}
      className={
        "fixed inset-0 z-30 flex items-center justify-center overflow-hidden p-6 " +
        (reducedMotion
          ? ""
          : active
            ? "animate-in fade-in-0 duration-300"
            : "animate-out fade-out-0 fill-mode-forwards duration-200")
      }
      role="group"
      style={{ paddingRight: reservedWidth + STAGE_GUTTER }}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-black/35 backdrop-blur-[3px]"
      />

      <div className="relative" style={{ transform: `scale(${phoneScale})` }}>
        <div
          className={
            "relative rounded-[3.4rem] bg-neutral-950 p-[10px] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)] ring-1 ring-white/10 " +
            (reducedMotion
              ? ""
              : active
                ? "animate-in fade-in-0 zoom-in-95 duration-300 ease-out"
                : "animate-out fade-out-0 zoom-out-95 fill-mode-forwards duration-200 ease-in")
          }
        >
          <div className="app-backdrop relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[2.9rem] bg-background">
            <ThemeWallpaper contained />
            <ThemeBackdrop contained />

            <div
              aria-hidden
              className="relative z-20 flex h-11 shrink-0 items-center justify-between px-7 pt-1 text-[13px] font-semibold tracking-tight text-foreground"
            >
              <span>9:41</span>
              <span className="absolute top-[9px] left-1/2 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-neutral-950 ring-1 ring-white/10" />
              <span className="flex items-center gap-1.5">
                <Signal className="size-3.5" strokeWidth={2.4} />
                <Wifi className="size-3.5" strokeWidth={2.4} />
                <BatteryFull className="size-4" strokeWidth={1.8} />
              </span>
            </div>

            <div className="relative z-10 min-h-0 flex-1">{children}</div>

            <span
              aria-hidden
              className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 h-1 w-28 -translate-x-1/2 rounded-full bg-foreground/40"
            />
          </div>
        </div>

        <span
          aria-hidden
          className="absolute top-[148px] -left-[3px] h-16 w-[3px] rounded-l-md bg-neutral-700"
        />
        <span
          aria-hidden
          className="absolute top-[228px] -left-[3px] h-12 w-[3px] rounded-l-md bg-neutral-700"
        />
        <span
          aria-hidden
          className="absolute top-[184px] -right-[3px] h-20 w-[3px] rounded-r-md bg-neutral-700"
        />
      </div>
    </div>
  );
}
