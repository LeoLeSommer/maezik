"use client";

import { useCallback } from "react";

import {
  normalizeWidgets as normalizeWidgetMap,
  removeWidget as removeWidgetFromMap,
  updateWidget as updateWidgetInMap,
} from "@/features/home/widgets/homeWidget";
import type { HomeWidget } from "@/features/home/widgets/types";
import { usePageDocument } from "@/shared/page/PageDocumentProvider";

export default function useHomeWidgets() {
  const { document, update } = usePageDocument();

  const updateWidget = useCallback(
    (cardId: string, widget: HomeWidget) => {
      update((current) => {
        const widgets = updateWidgetInMap(current.widgets, cardId, widget);

        return widgets === current.widgets ? current : { ...current, widgets };
      });
    },
    [update],
  );

  const normalizeWidgets = useCallback(() => {
    update((current) => {
      const widgets = normalizeWidgetMap(current.widgets);

      return widgets === current.widgets ? current : { ...current, widgets };
    });
  }, [update]);

  const removeWidget = useCallback(
    (cardId: string) => {
      update((current) => {
        const widgets = removeWidgetFromMap(current.widgets, cardId);

        return widgets === current.widgets ? current : { ...current, widgets };
      });
    },
    [update],
  );

  return {
    widgets: document.widgets,
    updateWidget,
    normalizeWidgets,
    removeWidget,
  };
}
