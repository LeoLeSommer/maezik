import type { BandcampWidgetData } from "@/features/home/widgets/bandcamp/types";
import type { WidgetModel } from "@/features/home/widgets/definition";

const BANDCAMP_CARD_SIZES = ["2x2", "2x4", "4x2", "4x4"] as const;

export const bandcampModel: WidgetModel<BandcampWidgetData> = {
  type: "bandcamp",
  sizes: BANDCAMP_CARD_SIZES,
  toolbarWidth: 296,
  add: {
    labelKey: "home.widgets.bandcamp.addLabel",
    hintKey: "home.widgets.bandcamp.addHint",
  },
  createData: () => ({
    type: "bandcamp",
    url: "",
    itemId: "",
    itemType: "album" as const,
  }),
  equals: (first, second) =>
    first.url === second.url &&
    first.itemId === second.itemId &&
    first.itemType === second.itemType,
  normalize: (widget) => {
    const url = widget.url.trim();

    return url === widget.url ? widget : { ...widget, url };
  },
  validate: (value): value is BandcampWidgetData =>
    value.type === "bandcamp" &&
    typeof value.url === "string" &&
    typeof value.itemId === "string" &&
    (value.itemType === "album" || value.itemType === "track"),
  isFullBleed: () => true,
  autoOpenUrlEditor: (widget) => widget.itemId === "",
};
