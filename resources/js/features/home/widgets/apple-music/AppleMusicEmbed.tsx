"use client";

import { useTranslation } from "react-i18next";

import {
  getAppleMusicCanvas,
  getAppleMusicEmbedUrl,
} from "@/features/home/widgets/apple-music/appleMusic";
import type { AppleMusicItem } from "@/features/home/widgets/apple-music/types";
import useTheme from "@/shared/hooks/useTheme";

export type AppleMusicEmbedProps = {
  item: AppleMusicItem;
  width: number;
};

export default function AppleMusicEmbed({ item, width }: AppleMusicEmbedProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();
  const canvas = getAppleMusicCanvas(width);

  return (
    <div className="relative h-full w-full overflow-hidden bg-card">
      <iframe
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
        allowFullScreen
        className="absolute left-0 top-0 border-0"
        src={getAppleMusicEmbedUrl(item, mode)}
        style={{
          width: canvas.virtualWidth,
          height: canvas.virtualHeight,
          transform: `scale(${canvas.scale})`,
          transformOrigin: "top left",
        }}
        title={t("home.widgets.apple_music.playerLabel")}
      />
    </div>
  );
}
