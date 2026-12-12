"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect } from "react";

import i18next, { detectLanguage } from "@/i18n";
import DevicePreviewProvider from "@/shared/components/DevicePreviewProvider";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import ThemeScene from "@/shared/components/theme/ThemeScene";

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
        <DevicePreviewProvider>
          {children}
          <ThemeScene />
        </DevicePreviewProvider>
      </ThemeProvider>
    </NextThemesProvider>
  );
}
