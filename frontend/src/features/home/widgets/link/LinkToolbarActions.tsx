"use client";

import { Image as ImageIcon, Link2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { WidgetToolbarActionsProps } from "@/features/home/widgets/definition";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";

export default function LinkToolbarActions({
  size,
  onOpenUrlEditor,
  onRequestFocusUrl,
  onOpenOverlay,
}: WidgetToolbarActionsProps<LinkWidgetData>) {
  const { t } = useTranslation();

  return (
    <>
      <Separator className="mx-1 h-6" orientation="vertical" />
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button
          aria-label={t("home.widgets.link.editLink")}
          onClick={size === "1x1" ? onOpenUrlEditor : onRequestFocusUrl}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Link2 />
        </Button>

        <Button
          aria-label={t("home.widgets.link.editImage")}
          onClick={onOpenOverlay}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <ImageIcon />
        </Button>
      </div>
    </>
  );
}
