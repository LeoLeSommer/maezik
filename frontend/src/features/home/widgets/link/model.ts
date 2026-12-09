import type { WidgetModel } from "@/features/home/widgets/definition";
import type {
  LinkWidgetData,
  LinkWidgetImage,
} from "@/features/home/widgets/link/types";

const LINK_CARD_SIZES = ["1x1", "2x2", "2x4", "4x2"] as const;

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

function isLinkImage(value: unknown): value is LinkWidgetImage {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const image = value as Record<string, unknown>;

  return (
    typeof image.uri === "string" &&
    Number.isFinite(image.scale) &&
    Number.isFinite(image.offsetX) &&
    Number.isFinite(image.offsetY)
  );
}

export const linkModel: WidgetModel<LinkWidgetData> = {
  type: "link",
  sizes: LINK_CARD_SIZES,
  toolbarWidth: 336,
  add: {
    labelKey: "home.widgets.link.addLabel",
    hintKey: "home.widgets.link.addHint",
  },
  createData: () => ({ type: "link", url: "", label: "" }),
  equals: (first, second) =>
    first.url === second.url &&
    first.label === second.label &&
    isSameLinkImage(first.image, second.image),
  normalize: (widget) => {
    const url = widget.url.trim();
    const label = widget.label.trim();

    return url === widget.url && label === widget.label
      ? widget
      : { ...widget, url, label };
  },
  validate: (value): value is LinkWidgetData =>
    value.type === "link" &&
    typeof value.url === "string" &&
    typeof value.label === "string" &&
    (value.image === undefined || isLinkImage(value.image)),
  isFullBleed: (_widget, size) => size === "1x1",
  focusOnCreate: true,
};
