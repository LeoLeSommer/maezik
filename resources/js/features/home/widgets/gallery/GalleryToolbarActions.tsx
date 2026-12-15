"use client";

import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { GalleryWidgetData } from "@/features/home/widgets/gallery/types";
import type { WidgetToolbarActionsProps } from "@/features/home/widgets/definition";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";

export default function GalleryToolbarActions({
  onOpenOverlay,
}: WidgetToolbarActionsProps<GalleryWidgetData>) {
  const { t } = useTranslation();

  return (
    <>
      <Separator className="mx-1 h-6" orientation="vertical" />
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button
          aria-label={t("home.widgets.gallery.editImages")}
          onClick={onOpenOverlay}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Images />
        </Button>
      </div>
    </>
  );
}
