import type { BandcampWidgetData } from "@/features/home/widgets/bandcamp/types";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";
import type { TextWidgetData } from "@/features/home/widgets/text/types";
import type { VideoWidgetData } from "@/features/home/widgets/video/types";
import type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";

export type {
  BandcampItemType,
  BandcampWidgetData,
} from "@/features/home/widgets/bandcamp/types";
export type {
  LinkWidgetData,
  LinkWidgetImage,
} from "@/features/home/widgets/link/types";
export type { TextWidgetData } from "@/features/home/widgets/text/types";
export type { VideoWidgetData } from "@/features/home/widgets/video/types";
export type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";

export type HomeWidget =
  | TextWidgetData
  | LinkWidgetData
  | VideoWidgetData
  | YoutubeWidgetData
  | BandcampWidgetData;

export type WidgetType = HomeWidget["type"];

export type WidgetOfType<T extends WidgetType> = Extract<
  HomeWidget,
  { type: T }
>;

export type WidgetMap = Record<string, HomeWidget>;
