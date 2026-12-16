"use client";

import { Link2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { AppleMusicWidgetData } from "@/features/home/widgets/apple-music/types";
import type { WidgetToolbarActionsProps } from "@/features/home/widgets/definition";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";

export default function AppleMusicToolbarActions({
  onOpenUrlEditor,
}: WidgetToolbarActionsProps<AppleMusicWidgetData>) {
  const { t } = useTranslation();

  return (
    <>
      <Separator className="mx-1 h-6" orientation="vertical" />
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button
          aria-label={t("home.widgets.apple_music.editLink")}
          onClick={onOpenUrlEditor}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Link2 />
        </Button>
      </div>
    </>
  );
}
