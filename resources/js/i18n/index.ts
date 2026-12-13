import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import fr from "./locales/fr.json";

export const supportedLanguages = ["en", "fr"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export function createI18n(locale: SupportedLanguage) {
  const instance = i18next.createInstance();

  void instance.use(initReactI18next).init({
    resources: { en: { translation: en }, fr: { translation: fr } },
    lng: locale,
    fallbackLng: "en",
    supportedLngs: supportedLanguages,
    interpolation: { escapeValue: false },
    initAsync: false,
  });

  return instance;
}

export function detectLanguage(
  languages?: readonly (string | undefined)[],
): SupportedLanguage {
  const override = import.meta.env.VITE_APP_LOCALE;
  const candidates =
    languages ?? (typeof navigator === "undefined" ? [] : navigator.languages);

  for (const candidate of [override, ...candidates]) {
    if (!candidate) {
      continue;
    }

    const code = candidate.slice(0, 2).toLowerCase();

    if (supportedLanguages.includes(code as SupportedLanguage)) {
      return code as SupportedLanguage;
    }
  }

  return "en";
}
