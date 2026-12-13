"use client";

import { SquarePlay } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { WidgetBodyProps } from "@/features/home/widgets/definition";
import type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";
import {
  getYoutubeThumbnailUrl,
  getYoutubeVideoId,
} from "@/features/home/widgets/youtube/youtube";

import YoutubeEmbed from "./YoutubeEmbed";

export type YoutubeWidgetProps = WidgetBodyProps<YoutubeWidgetData>;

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
              ? t("home.widgets.youtube.emptyHint")
              : t("home.widgets.youtube.invalid")}
          </span>
        </div>
      );
    }

    return (
      <div className="flex-1 overflow-hidden rounded-xl bg-black">
        <img
          alt={t("home.widgets.youtube.previewLabel")}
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
          {t("home.widgets.youtube.empty")}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("home.widgets.youtube.emptyHint")}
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
