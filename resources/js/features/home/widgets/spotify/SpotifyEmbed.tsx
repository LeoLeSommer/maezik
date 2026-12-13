"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { CardSize } from "@/features/home/helpers/gridLayout";
import {
  extractSpotifyBackground,
  getSpotifyBackgroundColor,
  getSpotifyEmbedUrl,
  SPOTIFY_DARK_BRIGHTNESS,
  type SpotifyBackground,
} from "@/features/home/widgets/spotify/spotify";
import type { SpotifyItem } from "@/features/home/widgets/spotify/types";
import useTheme from "@/shared/hooks/useTheme";

const FULL_PLAYER_SIZE = 480;

export type SpotifyEmbedProps = {
  item: SpotifyItem;
  size: CardSize;
  width: number;
  height: number;
};

export default function SpotifyEmbed({
  item,
  size,
  width,
  height,
}: SpotifyEmbedProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();
  const [background, setBackground] = useState<SpotifyBackground | null>(null);
  const isFullPlayer = size === "4x4";
  const scale =
    isFullPlayer && width > 0 && height > 0
      ? Math.min(width, height) / FULL_PLAYER_SIZE
      : 1;
  const embedUrl = getSpotifyEmbedUrl(item);

  useEffect(() => {
    const controller = new AbortController();

    void (async () => {
      try {
        const response = await fetch(
          `/api/embed?provider=spotify&url=${encodeURIComponent(embedUrl)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          return;
        }

        const data: unknown = await response.json();

        if (
          typeof data === "object" &&
          data !== null &&
          "html" in data &&
          typeof data.html === "string"
        ) {
          const background = extractSpotifyBackground(data.html);

          if (background) {
            setBackground(background);
          }
        }
      } catch {
        // Best effort: the widget keeps the card background without the player color.
      }
    })();

    return () => controller.abort();
  }, [embedUrl]);

  const backgroundColor = background
    ? getSpotifyBackgroundColor(background, mode)
    : undefined;
  const filter =
    mode === "dark" ? `brightness(${SPOTIFY_DARK_BRIGHTNESS})` : undefined;

  // Spotify paints a white canvas under its fixed-height compact player in dark color schemes.
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-card"
      style={backgroundColor ? { backgroundColor } : undefined}
    >
      <iframe
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        className="absolute left-0 top-0 border-0"
        src={getSpotifyEmbedUrl(item)}
        style={
          isFullPlayer
            ? {
                colorScheme: "light",
                filter,
                width: FULL_PLAYER_SIZE,
                height: FULL_PLAYER_SIZE,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }
            : {
                colorScheme: "light",
                filter,
                width: "100%",
                height: "100%",
              }
        }
        title={t("home.widgets.spotify.playerLabel")}
      />
    </div>
  );
}
