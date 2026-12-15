import type { WidgetModel } from "@/features/home/widgets/definition";
import type { DeezerWidgetData } from "@/features/home/widgets/deezer/types";

const DEEZER_CARD_SIZES = ["2x2", "4x2", "2x4", "4x4"] as const;

export const deezerModel: WidgetModel<DeezerWidgetData> = {
  type: "deezer",
  sizes: DEEZER_CARD_SIZES,
  defaultSize: "4x4",
  toolbarWidth: 208,
  add: {
    labelKey: "home.widgets.deezer.addLabel",
    hintKey: "home.widgets.deezer.addHint",
  },
  createData: () => ({ type: "deezer", url: "" }),
  equals: (first, second) => first.url === second.url,
  normalize: (widget) => {
    const url = widget.url.trim();

    return url === widget.url ? widget : { ...widget, url };
  },
  validate: (value): value is DeezerWidgetData =>
    value.type === "deezer" && typeof value.url === "string",
  isFullBleed: () => true,
  autoOpenUrlEditor: (widget) => widget.url === "",
};
