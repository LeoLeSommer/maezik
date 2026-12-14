"use client";

import { useTranslation } from "react-i18next";

import { getDeezerEmbedUrl } from "@/features/home/widgets/deezer/deezer";
import type { DeezerItem } from "@/features/home/widgets/deezer/types";
import useTheme from "@/shared/hooks/useTheme";

export type DeezerEmbedProps = {
  item: DeezerItem;
};

export default function DeezerEmbed({ item }: DeezerEmbedProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();

  return (
    <iframe
      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full border-0"
      src={getDeezerEmbedUrl(item, mode)}
      title={t("home.widgets.deezer.playerLabel")}
    />
  );
}
