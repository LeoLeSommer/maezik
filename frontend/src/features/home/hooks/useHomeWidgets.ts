"use client";

import { useCallback, useEffect, useState } from "react";

import { INITIAL_WIDGETS } from "@/features/home/helpers/homeSeed";
import { loadWidgets, saveWidgets } from "@/features/home/helpers/homeStorage";
import {
  normalizeWidgets as normalizeWidgetMap,
  removeWidget as removeWidgetFromMap,
  updateWidget as updateWidgetInMap,
} from "@/features/home/widgets/homeWidget";
import type { HomeWidget, WidgetMap } from "@/features/home/widgets/types";
import useHydrated from "@/shared/hooks/useHydrated";

export default function useHomeWidgets() {
  const hydrated = useHydrated();
  const [widgets, setWidgets] = useState<WidgetMap>(
    () => loadWidgets() ?? INITIAL_WIDGETS,
  );

  useEffect(() => {
    if (hydrated) {
      saveWidgets(widgets);
    }
  }, [hydrated, widgets]);

  const updateWidget = useCallback((cardId: string, widget: HomeWidget) => {
    setWidgets((current) => updateWidgetInMap(current, cardId, widget));
  }, []);

  const normalizeWidgets = useCallback(() => {
    setWidgets((current) => normalizeWidgetMap(current));
  }, []);

  const removeWidget = useCallback((cardId: string) => {
    setWidgets((current) => removeWidgetFromMap(current, cardId));
  }, []);

  return { widgets, updateWidget, normalizeWidgets, removeWidget };
}
