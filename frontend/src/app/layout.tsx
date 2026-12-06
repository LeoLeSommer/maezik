import type { Metadata } from "next";

import Providers from "@/shared/components/Providers";

import "./globals.css";

export const metadata: Metadata = {
  title: "Moazik",
  description: "A personalized grid of widgets.",
  icons: { icon: "/favicon.png" },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var mode = "light";
    var legacyTint = null;
    var raw = localStorage.getItem("moazik.theme");

    if (raw === "dark") {
      mode = "dark";
    } else if (raw && raw.charAt(0) === "{") {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.themeId === "basic-dark") {
          mode = "dark";
        }
        if (parsed && typeof parsed.tintId === "string") {
          legacyTint = parsed.tintId;
        }
        localStorage.setItem("moazik.theme", mode);
      } catch (error) {}
    }

    var tints = {};
    try {
      tints = JSON.parse(localStorage.getItem("moazik.tints") || "{}") || {};
    } catch (error) {}

    if (legacyTint) {
      tints = { light: legacyTint, dark: legacyTint };
      localStorage.setItem("moazik.tints", JSON.stringify(tints));
    }

    var tint = tints[mode] || legacyTint || "sage";
    var root = document.documentElement;

    root.dataset.tint = tint;
    root.classList.toggle("dark", mode === "dark");
    root.classList.toggle("light", mode !== "dark");
    root.style.colorScheme = mode;
  } catch (error) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="light" data-tint="sage" lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
