"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import WidgetTypeIcon from "@/features/home/components/widgets/WidgetTypeIcon";
import {
  ADD_WIDGET_OPTIONS,
  type AddWidgetType,
} from "@/features/home/helpers/addWidget";
import type { Rect } from "@/features/home/helpers/gridLayout";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";

const SLOT_CLASSNAME =
  "theme-slot flex h-full w-full cursor-pointer items-center justify-center rounded-3xl border-2 border-dashed border-primary/25 bg-primary/5 transition hover:border-primary/40 hover:bg-primary/10 active:scale-[0.98]";

export type AddWidgetSlotProps = {
  rect: Rect;
  compact: boolean;
  onPressAdd: () => void;
  onSelect: (type: AddWidgetType) => void;
};

export default function AddWidgetSlot({
  rect,
  compact,
  onPressAdd,
  onSelect,
}: AddWidgetSlotProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const slotFace = (
    <span className="theme-slot-face flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Plus className="size-8" strokeWidth={1.5} />
    </span>
  );

  return (
    <div
      className="absolute left-0 top-0 transition-[width,height,transform] duration-200 ease-out"
      style={{
        width: rect.width,
        height: rect.height,
        transform: `translate(${rect.x}px, ${rect.y}px)`,
      }}
    >
      {compact ? (
        <button
          aria-label={t("home.addWidget")}
          className={SLOT_CLASSNAME}
          onClick={onPressAdd}
          type="button"
        >
          {slotFace}
        </button>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <button
                aria-expanded={open}
                aria-label={t("home.addWidget")}
                className={SLOT_CLASSNAME}
                type="button"
              >
                {slotFace}
              </button>
            }
          />
          <PopoverContent align="start" className="w-80 p-2">
            {ADD_WIDGET_OPTIONS.map((option) => (
              <button
                key={option.type}
                className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-accent"
                onClick={() => {
                  setOpen(false);
                  onSelect(option.type);
                }}
                type="button"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-surface-foreground">
                  <WidgetTypeIcon type={option.type} />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {t(option.labelKey)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t(option.hintKey)}
                  </span>
                </span>
              </button>
            ))}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
