"use client";

import { useMemo } from "react";
import { I18nextProvider } from "react-i18next";

import { createI18n, type SupportedLanguage } from "@/i18n";
import BaseModeProvider from "@/shared/components/BaseModeProvider";

export type I18nProviderProps = {
  locale: SupportedLanguage;
  children: React.ReactNode;
};

export default function I18nProvider({ locale, children }: I18nProviderProps) {
  const i18n = useMemo(() => createI18n(locale), [locale]);

  return (
    <I18nextProvider i18n={i18n}>
      <BaseModeProvider>{children}</BaseModeProvider>
    </I18nextProvider>
  );
}
