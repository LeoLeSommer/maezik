export type TextWidgetData = {
  type: "text";
  text: string;
};

export type HomeWidget = TextWidgetData;

export type WidgetMap = Record<string, HomeWidget>;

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

export function setWidgetText(
  widgets: WidgetMap,
  cardId: string,
  text: string,
): WidgetMap {
  const current = widgets[cardId];

  if (current?.type === "text" && current.text === text) {
    return widgets;
  }

  return { ...widgets, [cardId]: { type: "text", text } };
}

export function trimWidgetTextEnds(widgets: WidgetMap): WidgetMap {
  let changed = false;
  const next: WidgetMap = {};

  for (const [cardId, widget] of Object.entries(widgets)) {
    const text = widget.text.replace(/\s+$/, "");

    if (text !== widget.text) {
      changed = true;
    }

    next[cardId] = { ...widget, text };
  }

  return changed ? next : widgets;
}
