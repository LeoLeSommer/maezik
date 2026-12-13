import type { WidgetModel } from "@/features/home/widgets/definition";
import type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";

const YOUTUBE_CARD_SIZES = ["2x2", "4x2", "4x4"] as const;

export const youtubeModel: WidgetModel<YoutubeWidgetData> = {
  type: "youtube",
  sizes: YOUTUBE_CARD_SIZES,
  toolbarWidth: 252,
  add: {
    labelKey: "home.widgets.youtube.addLabel",
    hintKey: "home.widgets.youtube.addHint",
  },
  createData: () => ({ type: "youtube", url: "" }),
  equals: (first, second) => first.url === second.url,
  normalize: (widget) => {
    const url = widget.url.trim();

    return url === widget.url ? widget : { ...widget, url };
  },
  validate: (value): value is YoutubeWidgetData =>
    value.type === "youtube" && typeof value.url === "string",
  isFullBleed: () => true,
  autoOpenUrlEditor: (widget) => widget.url === "",
};
