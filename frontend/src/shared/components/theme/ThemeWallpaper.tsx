"use client";

import useHydrated from "@/shared/hooks/useHydrated";
import useMediaUrl from "@/shared/hooks/useMediaUrl";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeWallpaperProps = {
  contained?: boolean;
};

export default function ThemeWallpaper({
  contained = false,
}: ThemeWallpaperProps) {
  const hydrated = useHydrated();
  const { theme, wallpaper } = useTheme();
  const { url } = useMediaUrl(wallpaper ?? undefined);

  if (!hydrated || !theme.wallpaper || wallpaper === null || url === "") {
    return null;
  }

  return (
    <div
      aria-hidden
      className={
        "theme-wallpaper pointer-events-none z-0 " +
        (contained ? "absolute inset-0" : "fixed inset-0")
      }
      style={{ backgroundImage: `url(${url})` }}
    />
  );
}
