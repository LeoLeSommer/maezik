import type { WidgetModel } from "@/features/home/widgets/definition";
import type { VideoWidgetData } from "@/features/home/widgets/video/types";

const VIDEO_CARD_SIZES = ["2x2", "4x2", "4x4"] as const;

export const videoModel: WidgetModel<VideoWidgetData> = {
  type: "video",
  sizes: VIDEO_CARD_SIZES,
  toolbarWidth: 280,
  add: {
    labelKey: "home.widgets.video.addLabel",
    hintKey: "home.widgets.video.addHint",
  },
  createData: () => ({ type: "video", uri: "", loop: false }),
  equals: (first, second) =>
    first.uri === second.uri &&
    (first.loop ?? false) === (second.loop ?? false),
  normalize: (widget) => widget,
  validate: (value): value is VideoWidgetData =>
    value.type === "video" &&
    typeof value.uri === "string" &&
    (value.loop === undefined || typeof value.loop === "boolean"),
  isFullBleed: () => true,
};
