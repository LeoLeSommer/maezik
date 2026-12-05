import { useCallback, useEffect, useState } from "react";

import { INITIAL_WIDGETS } from "@/features/home/helpers/homeSeed";
import { loadWidgets, saveWidgets } from "@/features/home/helpers/homeStorage";
import {
  removeWidget as removeWidgetFromMap,
  setLinkWidget,
  setVideoWidget,
  setWidgetText,
  setYoutubeWidget,
  trimWidgetTextEnds,
  type LinkWidgetData,
  type VideoWidgetData,
  type WidgetMap,
  type YoutubeWidgetData,
} from "@/features/home/helpers/widgets";

export default function useHomeWidgets() {
  const [widgets, setWidgets] = useState<WidgetMap>(
    () => loadWidgets() ?? INITIAL_WIDGETS,
  );

  useEffect(() => {
    saveWidgets(widgets);
  }, [widgets]);

  const updateWidgetText = useCallback((cardId: string, text: string) => {
    setWidgets((current) => setWidgetText(current, cardId, text));
  }, []);

  const updateWidgetLink = useCallback(
    (cardId: string, link: LinkWidgetData) => {
      setWidgets((current) => setLinkWidget(current, cardId, link));
    },
    [],
  );

  const updateWidgetVideo = useCallback(
    (cardId: string, video: VideoWidgetData) => {
      setWidgets((current) => setVideoWidget(current, cardId, video));
    },
    [],
  );

  const updateWidgetYoutube = useCallback(
    (cardId: string, youtube: YoutubeWidgetData) => {
      setWidgets((current) => setYoutubeWidget(current, cardId, youtube));
    },
    [],
  );

  const trimTextEnds = useCallback(() => {
    setWidgets((current) => trimWidgetTextEnds(current));
  }, []);

  const removeWidget = useCallback((cardId: string) => {
    setWidgets((current) => removeWidgetFromMap(current, cardId));
  }, []);

  return {
    widgets,
    updateWidgetText,
    updateWidgetLink,
    updateWidgetVideo,
    updateWidgetYoutube,
    trimTextEnds,
    removeWidget,
  };
}
