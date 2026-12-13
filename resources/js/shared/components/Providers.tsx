"use client";

import { I18nextProvider } from "react-i18next";
import { useMemo } from "react";

import { createI18n, type SupportedLanguage } from "@/i18n";
import DevicePreviewProvider from "@/shared/components/DevicePreviewProvider";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import ThemeScene from "@/shared/components/theme/ThemeScene";

export type ProvidersProps = {
  locale: SupportedLanguage;
  children: React.ReactNode;
};

export default function Providers({ locale, children }: ProvidersProps) {
  const i18n = useMemo(() => createI18n(locale), [locale]);

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <DevicePreviewProvider>
          {children}
          <ThemeScene />
        </DevicePreviewProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}
