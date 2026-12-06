"use client";

import { SquarePlay } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { YoutubeWidgetData } from "@/features/home/helpers/widgets";
import {
  getYoutubeThumbnailUrl,
  getYoutubeVideoId,
} from "@/features/home/helpers/youtube";

import YoutubeEmbed from "./YoutubeEmbed";

export type YoutubeWidgetProps = {
  widget: YoutubeWidgetData;
  editing: boolean;
};

export default function YoutubeWidget({ widget, editing }: YoutubeWidgetProps) {
  const { t } = useTranslation();
  const videoId = getYoutubeVideoId(widget.url);

  if (editing) {
    if (videoId === "") {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl bg-muted px-3 text-center">
          <SquarePlay
            className="size-6 text-muted-foreground"
            strokeWidth={1.8}
          />
          <span className="text-xs text-muted-foreground">
            {widget.url === ""
              ? t("home.youtubeWidgetEmptyHint")
              : t("home.youtubeWidgetInvalid")}
          </span>
        </div>
      );
    }

    return (
      <div className="flex-1 overflow-hidden rounded-xl bg-black">
        <img
          alt={t("home.youtubeWidgetPreviewLabel")}
          className="h-full w-full object-cover"
          draggable={false}
          src={getYoutubeThumbnailUrl(videoId)}
        />
      </div>
    );
  }

  if (videoId === "") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-1 bg-muted px-2 text-center">
        <span className="text-sm font-semibold text-muted-foreground">
          {t("home.youtubeWidgetEmpty")}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("home.youtubeWidgetEmptyHint")}
        </span>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-black">
      <YoutubeEmbed key={videoId} videoId={videoId} />
    </div>
  );
}
