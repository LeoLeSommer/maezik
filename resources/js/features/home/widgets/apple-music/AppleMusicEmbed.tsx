"use client";

import { useTranslation } from "react-i18next";

import { getAppleMusicEmbedUrl } from "@/features/home/widgets/apple-music/appleMusic";
import type { AppleMusicItem } from "@/features/home/widgets/apple-music/types";
import useTheme from "@/shared/hooks/useTheme";

export type AppleMusicEmbedProps = {
  item: AppleMusicItem;
};

export default function AppleMusicEmbed({ item }: AppleMusicEmbedProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();

  return (
    <iframe
      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full border-0"
      src={getAppleMusicEmbedUrl(item, mode)}
      title={t("home.widgets.apple_music.playerLabel")}
    />
  );
}
