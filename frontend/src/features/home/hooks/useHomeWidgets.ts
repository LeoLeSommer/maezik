import { useCallback, useState } from "react";

import { INITIAL_WIDGET_TEXTS } from "@/features/home/helpers/homeSeed";
import {
  createInitialWidgets,
  setWidgetText,
  trimWidgetTextEnds,
  type WidgetMap,
} from "@/features/home/helpers/widgets";

export default function useHomeWidgets() {
  const [widgets, setWidgets] = useState<WidgetMap>(() =>
    createInitialWidgets(INITIAL_WIDGET_TEXTS),
  );

  // In-memory for now; this is the swap point for local persistence or server sync.
  const updateWidgetText = useCallback((cardId: string, text: string) => {
    setWidgets((current) => setWidgetText(current, cardId, text));
  }, []);

  const trimTextEnds = useCallback(() => {
    setWidgets((current) => trimWidgetTextEnds(current));
  }, []);

  return { widgets, updateWidgetText, trimTextEnds };
}
