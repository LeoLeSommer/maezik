"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect } from "react";

import i18next, { detectLanguage } from "@/i18n";
import ThemeBackdrop from "@/shared/components/ThemeBackdrop";
import ThemeProvider from "@/shared/components/ThemeProvider";

export type ProvidersProps = {
  children: React.ReactNode;
};

export default function Providers({ children }: ProvidersProps) {
  useEffect(() => {
    void i18next.changeLanguage(detectLanguage());
  }, []);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      disableTransitionOnChange
      enableSystem={false}
      storageKey="moazik.theme"
    >
      <ThemeProvider>
        {children}
        <ThemeBackdrop />
      </ThemeProvider>
    </NextThemesProvider>
  );
}
