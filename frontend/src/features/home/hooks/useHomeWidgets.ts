"use client";

import { useCallback, useEffect, useState } from "react";

import { INITIAL_WIDGETS } from "@/features/home/helpers/homeSeed";
import { loadWidgets, saveWidgets } from "@/features/home/helpers/homeStorage";
import {
  removeWidget as removeWidgetFromMap,
  setBandcampWidget,
  setLinkWidget,
  setVideoWidget,
  setWidgetText,
  setYoutubeWidget,
  trimWidgetTextEnds,
  type BandcampWidgetData,
  type LinkWidgetData,
  type VideoWidgetData,
  type WidgetMap,
  type YoutubeWidgetData,
} from "@/features/home/helpers/widgets";
import useHydrated from "@/shared/hooks/useHydrated";

export default function useHomeWidgets() {
  const hydrated = useHydrated();
  const [widgets, setWidgets] = useState<WidgetMap>(
    () => loadWidgets() ?? INITIAL_WIDGETS,
  );

  useEffect(() => {
    if (hydrated) {
      saveWidgets(widgets);
    }
  }, [hydrated, widgets]);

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

  const updateWidgetBandcamp = useCallback(
    (cardId: string, bandcamp: BandcampWidgetData) => {
      setWidgets((current) => setBandcampWidget(current, cardId, bandcamp));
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
    updateWidgetBandcamp,
    trimTextEnds,
    removeWidget,
  };
}
