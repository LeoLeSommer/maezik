import { createElement } from "react";
import { useTranslation } from "react-i18next";

import { getYoutubeEmbedUrl } from "@/features/home/helpers/youtube";

export type YoutubeEmbedProps = {
  videoId: string;
};

export default function YoutubeEmbed({ videoId }: YoutubeEmbedProps) {
  const { t } = useTranslation();

  return createElement("iframe", {
    allow:
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    allowFullScreen: true,
    src: getYoutubeEmbedUrl(videoId),
    style: {
      border: 0,
      height: "100%",
      width: "100%",
    },
    title: t("home.youtubeWidgetPlayerLabel"),
  });
}
