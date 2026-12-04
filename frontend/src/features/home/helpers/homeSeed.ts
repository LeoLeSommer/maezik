import type { InitialCard } from "@/features/home/helpers/gridLayout";

export const INITIAL_CARDS: InitialCard[] = [
  { id: "card-1", size: "1x1" },
  { id: "card-2", size: "1x2" },
  { id: "card-3", size: "1x1" },
  { id: "card-4", size: "2x1" },
  { id: "card-5", size: "1x1" },
  { id: "card-6", size: "2x2" },
  { id: "card-7", size: "1x1" },
  { id: "card-8", size: "1x1" },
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
