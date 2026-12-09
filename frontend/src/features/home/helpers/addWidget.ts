import type { HomeWidget } from "@/features/home/helpers/widgets";

export type AddWidgetType = HomeWidget["type"];

export type AddWidgetOption = {
  type: AddWidgetType;
  labelKey: string;
  hintKey: string;
};

export const ADD_WIDGET_OPTIONS: readonly AddWidgetOption[] = [
  {
    type: "text",
    labelKey: "home.addWidgetText",
    hintKey: "home.addWidgetTextHint",
  },
  {
    type: "link",
    labelKey: "home.addWidgetLink",
    hintKey: "home.addWidgetLinkHint",
  },
  {
    type: "video",
    labelKey: "home.addWidgetVideo",
    hintKey: "home.addWidgetVideoHint",
  },
  {
    type: "youtube",
    labelKey: "home.addWidgetYoutube",
    hintKey: "home.addWidgetYoutubeHint",
  },
  {
    type: "bandcamp",
    labelKey: "home.addWidgetBandcamp",
    hintKey: "home.addWidgetBandcampHint",
  },
];
