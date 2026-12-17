"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { createWallpaperPreview } from "@/shared/helpers/wallpaperPreview";
import { usePageDocument } from "@/shared/page/PageDocumentProvider";
import useBaseMode from "@/shared/hooks/useBaseMode";
import {
  DEFAULT_THEME_ID,
  getTheme,
  isTintHue,
  resolveThemeColors,
  resolveThemeMode,
  toCssVariables,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/themes/themeTokens";
import { resolveThemeTint } from "@/themes/tintPreference";
import { preloadThemeUi } from "@/themes/themeUi";

export type ThemeContextValue = {
  themeId: ThemeId;
  mode: ThemeMode;
  tint: TintId | undefined;
  tintHue: number | undefined;
  wallpaper: string | null;
  previewThemeId: ThemeId | null;
  previewWallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTint: (tintId: TintId) => void;
  setTintHue: (hue: number) => void;
  setWallpaper: (uri: string | null) => void;
  previewTheme: (themeId: ThemeId) => void;
  previewWallpaperFile: (file: File) => void;
  clearWallpaperPreview: () => void;
  clearPreview: () => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const { document: pageDocument, update } = usePageDocument();
  const { setPageMode } = useBaseMode();
  const storedThemeId = (pageDocument.theme.themeId ||
    DEFAULT_THEME_ID) as ThemeId;
  const preferredMode = (pageDocument.theme.mode || "light") as ThemeMode;
  const tint = pageDocument.theme.tint;
  const tintHue = pageDocument.theme.tintHue;
  const storedWallpaper = pageDocument.theme.wallpaper ?? null;
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);
  const [previewWallpaper, setPreviewWallpaper] = useState<string | null>(null);
  const wallpaperPreviewRef = useRef<{ release: () => void } | null>(null);
  const themeId = previewThemeId ?? storedThemeId;
  const wallpaper = previewWallpaper ?? storedWallpaper;
  const mode = resolveThemeMode(themeId, preferredMode);

  const releaseWallpaperPreview = useCallback(() => {
    wallpaperPreviewRef.current?.release();
    wallpaperPreviewRef.current = null;
  }, []);

  const clearWallpaperPreview = useCallback(() => {
    releaseWallpaperPreview();
    setPreviewWallpaper(null);
  }, [releaseWallpaperPreview]);

  const clearPreview = useCallback(() => {
    clearWallpaperPreview();
    setPreviewThemeId(null);
  }, [clearWallpaperPreview]);

  const previewTheme = useCallback((nextThemeId: ThemeId) => {
    setPreviewThemeId(nextThemeId);
  }, []);

  const previewWallpaperFile = useCallback(
    (file: File) => {
      releaseWallpaperPreview();
      const preview = createWallpaperPreview(file);
      wallpaperPreviewRef.current = preview;
      setPreviewWallpaper(preview.url);
    },
    [releaseWallpaperPreview],
  );

  const setThemeId = useCallback(
    (nextThemeId: ThemeId) => {
      clearPreview();
      update((current) => ({
        ...current,
        theme: { ...current.theme, themeId: nextThemeId },
      }));
    },
    [clearPreview, update],
  );

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      update((current) => ({
        ...current,
        theme: { ...current.theme, mode: nextMode },
      }));
    },
    [update],
  );

  const setTint = useCallback(
    (nextTint: TintId) => {
      update((current) => {
        if (
          current.theme.tint === nextTint &&
          current.theme.tintHue === undefined
        ) {
          return current;
        }

        const theme = { ...current.theme, tint: nextTint };
        delete theme.tintHue;

        return { ...current, theme };
      });
    },
    [update],
  );

  const setTintHue = useCallback(
    (nextHue: number) => {
      if (!isTintHue(nextHue)) {
        return;
      }

      update((current) => {
        if (
          current.theme.tintHue === nextHue &&
          current.theme.tint === undefined
        ) {
          return current;
        }

        const theme = { ...current.theme, tintHue: nextHue };
        delete theme.tint;

        return { ...current, theme };
      });
    },
    [update],
  );

  const setWallpaper = useCallback(
    (uri: string | null) => {
      releaseWallpaperPreview();
      setPreviewWallpaper(null);
      update((current) => ({
        ...current,
        theme: { ...current.theme, wallpaper: uri ?? undefined },
      }));
    },
    [releaseWallpaperPreview, update],
  );

  useEffect(() => releaseWallpaperPreview, [releaseWallpaperPreview]);

  useEffect(() => {
    preloadThemeUi(themeId);
  }, [themeId]);

  useEffect(() => {
    setPageMode(mode);

    return () => setPageMode(null);
  }, [mode, setPageMode]);

  const theme = getTheme(themeId);
  const resolvedTint = resolveThemeTint(theme, tint, tintHue);
  const style = {
    colorScheme: mode,
    ...(resolvedTint.hue === undefined
      ? {}
      : toCssVariables(
          resolveThemeColors(themeId, undefined, mode, resolvedTint.hue),
        )),
  } as React.CSSProperties;

  const value = useMemo(
    () => ({
      themeId,
      mode,
      tint,
      tintHue,
      wallpaper,
      previewThemeId,
      previewWallpaper,
      setThemeId,
      setMode,
      setTint,
      setTintHue,
      setWallpaper,
      previewTheme,
      previewWallpaperFile,
      clearWallpaperPreview,
      clearPreview,
    }),
    [
      clearPreview,
      clearWallpaperPreview,
      mode,
      previewTheme,
      previewThemeId,
      previewWallpaper,
      previewWallpaperFile,
      setMode,
      setThemeId,
      setTint,
      setTintHue,
      setWallpaper,
      themeId,
      tint,
      tintHue,
      wallpaper,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className="page-theme"
        data-mode={mode}
        data-theme={themeId}
        data-tint={resolvedTint.tintId}
        style={style}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
