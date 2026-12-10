import { bandcampModel } from "@/features/home/widgets/bandcamp/model";
import type { WidgetModel } from "@/features/home/widgets/definition";
import { linkModel } from "@/features/home/widgets/link/model";
import { spotifyModel } from "@/features/home/widgets/spotify/model";
import { textModel } from "@/features/home/widgets/text/model";
import type {
  HomeWidget,
  WidgetOfType,
  WidgetType,
} from "@/features/home/widgets/types";
import { videoModel } from "@/features/home/widgets/video/model";
import { youtubeModel } from "@/features/home/widgets/youtube/model";

type WidgetModelMap = { [K in WidgetType]: WidgetModel<WidgetOfType<K>> };

export const WIDGET_MODELS: WidgetModelMap = {
  text: textModel,
  link: linkModel,
  video: videoModel,
  youtube: youtubeModel,
  bandcamp: bandcampModel,
  spotify: spotifyModel,
};

export const WIDGET_MODEL_ORDER: readonly WidgetType[] = [
  "text",
  "link",
  "video",
  "youtube",
  "bandcamp",
  "spotify",
];

export function getWidgetModel<T extends HomeWidget>(
  widget: T,
): WidgetModel<T> {
  return WIDGET_MODELS[widget.type] as unknown as WidgetModel<T>;
}
