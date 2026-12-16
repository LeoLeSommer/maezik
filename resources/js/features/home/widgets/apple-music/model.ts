import type { AppleMusicWidgetData } from "@/features/home/widgets/apple-music/types";
import type { WidgetModel } from "@/features/home/widgets/definition";

const APPLE_MUSIC_CARD_SIZES = ["2x2", "4x2", "2x4", "4x4"] as const;

export const appleMusicModel: WidgetModel<AppleMusicWidgetData> = {
  type: "apple_music",
  sizes: APPLE_MUSIC_CARD_SIZES,
  defaultSize: "4x4",
  toolbarWidth: 208,
  add: {
    labelKey: "home.widgets.apple_music.addLabel",
    hintKey: "home.widgets.apple_music.addHint",
  },
  createData: () => ({ type: "apple_music", url: "" }),
  equals: (first, second) => first.url === second.url,
  normalize: (widget) => {
    const url = widget.url.trim();

    return url === widget.url ? widget : { ...widget, url };
  },
  validate: (value): value is AppleMusicWidgetData =>
    value.type === "apple_music" && typeof value.url === "string",
  isFullBleed: () => true,
  autoOpenUrlEditor: (widget) => widget.url === "",
};
