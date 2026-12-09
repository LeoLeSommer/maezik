"use client";

import { Link2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { BandcampWidgetData } from "@/features/home/widgets/bandcamp/types";
import type { WidgetToolbarActionsProps } from "@/features/home/widgets/definition";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";

export default function BandcampToolbarActions({
  onOpenUrlEditor,
}: WidgetToolbarActionsProps<BandcampWidgetData>) {
  const { t } = useTranslation();

  return (
    <>
      <Separator className="mx-1 h-6" orientation="vertical" />
      <div className="flex flex-1 items-center justify-end gap-1">
        <Button
          aria-label={t("home.widgets.bandcamp.editLink")}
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
