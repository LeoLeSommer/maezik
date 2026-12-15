"use client";

import { useCallback, useState } from "react";

export default function useFittedFontSizes() {
  const [fittedFontSizes, setFittedFontSizes] = useState<
    Record<string, number>
  >({});

  const handleWidgetFitted = useCallback((cardId: string, fontSize: number) => {
    setFittedFontSizes((current) =>
      current[cardId] === fontSize
        ? current
        : { ...current, [cardId]: fontSize },
    );
  }, []);

  return { fittedFontSizes, handleWidgetFitted };
}
