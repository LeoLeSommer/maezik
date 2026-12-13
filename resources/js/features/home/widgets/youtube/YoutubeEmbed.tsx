"use client";

import { useTranslation } from "react-i18next";

import { getYoutubeEmbedUrl } from "@/features/home/widgets/youtube/youtube";

export type YoutubeEmbedProps = {
  videoId: string;
};

export default function YoutubeEmbed({ videoId }: YoutubeEmbedProps) {
  const { t } = useTranslation();

  return (
    <iframe
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      className="h-full w-full border-0"
      src={getYoutubeEmbedUrl(videoId)}
      title={t("home.widgets.youtube.playerLabel")}
    />
  );
}
