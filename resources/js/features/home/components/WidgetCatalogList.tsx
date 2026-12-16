"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  WIDGET_CATALOG,
  WIDGET_GROUPS,
  type WidgetGroup,
} from "@/features/home/widgets/definitions";
import type { WidgetType } from "@/features/home/widgets/types";

export type WidgetCatalogListProps = {
  onSelect: (type: WidgetType) => void;
};

type CatalogDefinition = (typeof WIDGET_CATALOG)[number];

const ENTER_ANIMATION = {
  back: "animate-in fade-in slide-in-from-left duration-200 ease-out",
  forward: "animate-in fade-in slide-in-from-right duration-200 ease-out",
} as const;

function WidgetCatalogButton({
  definition,
  onSelect,
}: {
  definition: CatalogDefinition;
  onSelect: (type: WidgetType) => void;
}) {
  const { t } = useTranslation();

  return (
    <button
      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-accent active:bg-accent"
      onClick={() => onSelect(definition.type)}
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
}

export default function WidgetCatalogList({
  onSelect,
}: WidgetCatalogListProps) {
  const { t } = useTranslation();
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [direction, setDirection] = useState<"forward" | "back" | null>(null);

  const inlineGroups = WIDGET_GROUPS.filter((group) => group.expanded);
  const categoryGroups = WIDGET_GROUPS.filter((group) => !group.expanded);
  const activeGroup = WIDGET_GROUPS.find((group) => group.id === activeGroupId);

  function openGroup(groupId: string) {
    setDirection("forward");
    setActiveGroupId(groupId);
  }

  function closeGroup() {
    setDirection("back");
    setActiveGroupId(null);
  }

  function renderGroupWidgets(group: WidgetGroup) {
    return group.types.map((type) => {
      const definition = WIDGET_CATALOG.find((entry) => entry.type === type);

      return definition ? (
        <WidgetCatalogButton
          key={type}
          definition={definition}
          onSelect={onSelect}
        />
      ) : null;
    });
  }

  if (activeGroup) {
    return (
      <div
        key={activeGroup.id}
        className={`flex flex-col ${direction ? ENTER_ANIMATION[direction] : ""}`}
      >
        <div className="flex items-center gap-1 pb-1 pl-1 pr-3">
          <button
            aria-label={t("home.widgets.common.addWidgetBack")}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
            onClick={closeGroup}
            type="button"
          >
            <ChevronLeft aria-hidden size={18} />
          </button>
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t(activeGroup.labelKey)}
          </h3>
        </div>

        <div className="flex flex-col">{renderGroupWidgets(activeGroup)}</div>
      </div>
    );
  }

  return (
    <div
      key="root"
      className={`flex flex-col gap-3 ${direction ? ENTER_ANIMATION[direction] : ""}`}
    >
      {inlineGroups.map((group) => (
        <section key={group.id} className="flex flex-col">
          <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t(group.labelKey)}
          </h3>
          {renderGroupWidgets(group)}
        </section>
      ))}

      <section className="flex flex-col">
        <h3 className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t("home.widgets.groups.categories")}
        </h3>
        {categoryGroups.map((group) => (
          <button
            key={group.id}
            className="flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition hover:bg-accent active:bg-accent"
            onClick={() => openGroup(group.id)}
            type="button"
          >
            <span className="text-sm font-semibold text-foreground">
              {t(group.labelKey)}
            </span>
            <ChevronRight
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
          </button>
        ))}
      </section>
    </div>
  );
}
