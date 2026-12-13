"use client";

import { useTranslation } from "react-i18next";

import { WIDGET_CATALOG } from "@/features/home/widgets/definitions";
import type { WidgetType } from "@/features/home/widgets/types";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";

export type AddWidgetMenuProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: WidgetType) => void;
};

export default function AddWidgetMenu({
  visible,
  onClose,
  onSelect,
}: AddWidgetMenuProps) {
  const { t } = useTranslation();

  return (
    <Sheet
      open={visible}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <SheetContent
        className="max-h-[90dvh] overflow-y-auto px-5 pb-8 pt-4"
        showCloseButton={false}
        side="bottom"
      >
        <SheetHeader>
          <SheetTitle>{t("home.widgets.common.addWidget")}</SheetTitle>
        </SheetHeader>

        <div className="grid grid-cols-2 gap-3">
          {WIDGET_CATALOG.map((definition) => (
            <button
              key={definition.type}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 text-left transition hover:border-ring hover:bg-muted active:scale-[0.98]"
              onClick={() => onSelect(definition.type)}
              type="button"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-surface-foreground">
                <definition.Icon aria-hidden size={20} strokeWidth={1.8} />
              </span>

              <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold text-foreground">
                  {t(definition.add.labelKey)}
                </span>
                <span className="text-xs leading-4 text-muted-foreground">
                  {t(definition.add.hintKey)}
                </span>
              </span>
            </button>
          ))}
        </div>

        <SheetFooter>
          <Button onClick={onClose} type="button" variant="outline">
            {t("home.widgets.common.addWidgetCancel")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
