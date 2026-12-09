"use client";

import { CircleAlert, Video } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { WidgetBodyProps } from "@/features/home/widgets/definition";
import type { VideoWidgetData } from "@/features/home/widgets/video/types";
import { Skeleton } from "@/shared/components/ui/skeleton";
import useMediaUrl from "@/shared/hooks/useMediaUrl";

export type VideoWidgetProps = WidgetBodyProps<VideoWidgetData>;

export default function VideoWidget({ widget, editing }: VideoWidgetProps) {
  const { t } = useTranslation();
  const { url, loading } = useMediaUrl(widget.uri);
  const [errorUrl, setErrorUrl] = useState<string | null>(null);
  const hasError = errorUrl !== null && errorUrl === url;

  if (widget.uri === "") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 bg-muted px-2">
        <Video className="size-7 text-surface-foreground" strokeWidth={1.8} />
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-sm font-semibold text-foreground">
            {t("home.widgets.video.empty")}
          </span>
          <span className="text-center text-xs text-muted-foreground">
            {t("home.widgets.video.emptyHint")}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden bg-black">
      {loading || url === "" ? (
        <Skeleton className="h-full w-full rounded-none" />
      ) : (
        <div
          className={`h-full w-full ${editing ? "pointer-events-none" : ""}`}
        >
          <video
            className="h-full w-full object-cover"
            controls={!editing}
            onError={() => setErrorUrl(url)}
            playsInline
            preload="metadata"
            src={url}
          />
        </div>
      )}

      {hasError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/70 px-3 text-white">
          <CircleAlert className="size-5" />
          <span className="text-center text-xs font-medium">
            {t("home.widgets.video.error")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
