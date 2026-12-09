import type { InitialCard } from "@/features/home/helpers/gridLayout";
import { createInitialWidgets } from "@/features/home/widgets/homeWidget";
import type { WidgetMap } from "@/features/home/widgets/types";

export const INITIAL_CARDS: InitialCard[] = [
  { id: "card-1", size: "2x2" },
  { id: "card-2", size: "2x4" },
  { id: "card-3", size: "2x2" },
  { id: "card-4", size: "4x2" },
  { id: "card-5", size: "2x2" },
  { id: "card-6", size: "4x4" },
  { id: "card-7", size: "2x2" },
  { id: "card-8", size: "2x2" },
];

export const INITIAL_WIDGET_TEXTS: Record<string, string> = {
  "card-1": "Bienvenue",
  "card-2": "Une idée par jour",
  "card-3": "Focus",
  "card-4": "Le texte s'adapte à l'espace disponible",
  "card-5": "2026",
  "card-6": "Moazik",
  "card-7": "Notes",
  "card-8": "À faire",
};

export const INITIAL_WIDGETS: WidgetMap = {
  ...createInitialWidgets(INITIAL_WIDGET_TEXTS),
  "card-3": {
    type: "link",
    url: "https://docs.expo.dev",
    label: "Documentation",
  },
};
