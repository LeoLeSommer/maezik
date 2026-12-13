"use client";

import { Video } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { WidgetToolbarActionsProps } from "@/features/home/widgets/definition";
import type { VideoWidgetData } from "@/features/home/widgets/video/types";
import { pickVideoAsync } from "@/features/home/widgets/video/videoPicker";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";

export default function VideoToolbarActions({
  widget,
  onChange,
}: WidgetToolbarActionsProps<VideoWidgetData>) {
  const { t } = useTranslation();

  const handlePick = async () => {
    try {
      const video = await pickVideoAsync();

      if (video) {
        onChange({ ...widget, uri: video.uri });
      }
    } catch {
      // Keep the empty state when the picker cannot open.
    }
  };

  return (
    <>
      <Separator className="mx-1 h-6" orientation="vertical" />
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button
          aria-label={
            widget.uri === ""
              ? t("home.widgets.video.pick")
              : t("home.widgets.video.replace")
          }
          onClick={() => void handlePick()}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Video />
        </Button>
      </div>
    </>
  );
}
