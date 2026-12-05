export type TextWidgetData = {
  type: "text";
  text: string;
};

// `offsetX` and `offsetY` are fractions of the icon tile size.
export type LinkWidgetImage = {
  uri: string;
  scale: number;
  offsetX: number;
  offsetY: number;
};

export type LinkWidgetData = {
  type: "link";
  url: string;
  label: string;
  image?: LinkWidgetImage;
};

export type HomeWidget = TextWidgetData | LinkWidgetData;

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

export function removeWidget(widgets: WidgetMap, cardId: string): WidgetMap {
  if (!(cardId in widgets)) {
    return widgets;
  }

  const next = { ...widgets };

  delete next[cardId];

  return next;
}

export function setLinkWidget(
  widgets: WidgetMap,
  cardId: string,
  link: LinkWidgetData,
): WidgetMap {
  const current = widgets[cardId];

  if (
    current?.type === "link" &&
    current.url === link.url &&
    current.label === link.label &&
    isSameLinkImage(current.image, link.image)
  ) {
    return widgets;
  }

  return { ...widgets, [cardId]: link };
}

function isSameLinkImage(
  first?: LinkWidgetImage,
  second?: LinkWidgetImage,
): boolean {
  if (!first || !second) {
    return first === second;
  }

  return (
    first.uri === second.uri &&
    first.scale === second.scale &&
    first.offsetX === second.offsetX &&
    first.offsetY === second.offsetY
  );
}

export function trimWidgetTextEnds(widgets: WidgetMap): WidgetMap {
  let changed = false;
  const next: WidgetMap = {};

  for (const [cardId, widget] of Object.entries(widgets)) {
    if (widget.type === "text") {
      const text = widget.text.replace(/\s+$/, "");

      if (text !== widget.text) {
        changed = true;
      }

      next[cardId] = { ...widget, text };
      continue;
    }

    const url = widget.url.trim();
    const label = widget.label.trim();

    if (url !== widget.url || label !== widget.label) {
      changed = true;
    }

    next[cardId] = { ...widget, url, label };
  }

  return changed ? next : widgets;
}
