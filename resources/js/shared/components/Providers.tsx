"use client";

import { type ReactNode } from "react";

import type { SupportedLanguage } from "@/i18n";
import I18nProvider from "@/shared/components/I18nProvider";
import DevicePreviewProvider from "@/shared/components/DevicePreviewProvider";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import ThemeScene from "@/shared/components/theme/ThemeScene";

export type ProvidersProps = {
  locale: SupportedLanguage;
  children: ReactNode;
};

export default function Providers({ locale, children }: ProvidersProps) {
  return (
    <I18nProvider locale={locale}>
      <ThemeProvider>
        <DevicePreviewProvider>
          {children}
          <ThemeScene />
        </DevicePreviewProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
