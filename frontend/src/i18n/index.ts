import i18next, { use as i18nextUse } from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import fr from "./locales/fr.json";

export const supportedLanguages = ["en", "fr"] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

export function detectLanguage(
  languages?: readonly (string | undefined)[],
): SupportedLanguage {
  const override = process.env.NEXT_PUBLIC_APP_LOCALE;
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

if (!i18next.isInitialized) {
  i18nextUse(initReactI18next).init({
    resources: { en: { translation: en }, fr: { translation: fr } },
    lng: "en",
    fallbackLng: "en",
    supportedLngs: supportedLanguages,
    interpolation: { escapeValue: false },
  });
}

export default i18next;
