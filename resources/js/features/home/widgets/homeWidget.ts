import { getWidgetModel } from "@/features/home/widgets/models";
import type {
  HomeWidget,
  TextWidgetData,
  WidgetMap,
} from "@/features/home/widgets/types";

export const EMPTY_TEXT_WIDGET: TextWidgetData = { type: "text", text: "" };

export function createInitialWidgets(texts: Record<string, string>): WidgetMap {
  const widgets: WidgetMap = {};

  for (const [cardId, text] of Object.entries(texts)) {
    widgets[cardId] = { type: "text", text };
  }

  return widgets;
}

export function getWidget(widgets: WidgetMap, cardId: string): HomeWidget {
  return widgets[cardId] ?? EMPTY_TEXT_WIDGET;
}

export function updateWidget<T extends HomeWidget>(
  widgets: WidgetMap,
  cardId: string,
  widget: T,
): WidgetMap {
  const current = widgets[cardId];

  if (
    current &&
    current.type === widget.type &&
    getWidgetModel(widget).equals(current as T, widget)
  ) {
    return widgets;
  }

  return { ...widgets, [cardId]: widget };
}

export function removeWidget(widgets: WidgetMap, cardId: string): WidgetMap {
  if (!(cardId in widgets)) {
    return widgets;
  }

  const next = { ...widgets };

  delete next[cardId];

  return next;
}

export function normalizeWidgets(widgets: WidgetMap): WidgetMap {
  let changed = false;
  const next: WidgetMap = {};

  for (const [cardId, widget] of Object.entries(widgets)) {
    const normalized = getWidgetModel(widget).normalize(widget);

    if (normalized !== widget) {
      changed = true;
    }

    next[cardId] = normalized;
  }

  return changed ? next : widgets;
}
