"use client";

import { useTranslation } from "react-i18next";

import {
  WIDGET_CATALOG,
  WIDGET_GROUPS,
} from "@/features/home/widgets/definitions";
import type { WidgetType } from "@/features/home/widgets/types";

export type WidgetCatalogListProps = {
  onSelect: (type: WidgetType) => void;
};

export default function WidgetCatalogList({
  onSelect,
}: WidgetCatalogListProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      {WIDGET_GROUPS.map((group) => (
        <section key={group.id} className="flex flex-col">
          <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t(group.labelKey)}
          </h3>

          {group.types.map((type) => {
            const definition = WIDGET_CATALOG.find(
              (entry) => entry.type === type,
            );

            if (!definition) {
              return null;
            }

            return (
              <button
                key={type}
                className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-accent active:bg-accent"
                onClick={() => onSelect(type)}
                type="button"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-surface-foreground">
                  <definition.Icon aria-hidden size={20} strokeWidth={1.8} />
                </span>

                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {t(definition.add.labelKey)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t(definition.add.hintKey)}
                  </span>
                </span>
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}
