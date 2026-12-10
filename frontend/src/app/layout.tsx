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
    var THEME_IDS = ["basic-light", "basic-dark", "christmas", "space", "pop-punk", "hippie"];
    var THEME_MODES = {
      "basic-light": "light",
      "basic-dark": "dark",
      christmas: "dark",
      space: "dark",
      "pop-punk": "dark",
      hippie: "light",
    };
    var DEFAULT_TINTS = {
      "basic-light": "sage",
      "basic-dark": "sage",
      christmas: "amber",
      space: "plum",
      "pop-punk": "rose",
      hippie: "amber",
    };
    var store = localStorage;
    var rawMode = store.getItem("moazik.theme");
    var storedMode = rawMode === "dark" ? "dark" : "light";

    if (rawMode && rawMode.charAt(0) === "{") {
      try {
        var legacy = JSON.parse(rawMode);
        if (legacy && legacy.themeId === "basic-dark") {
          storedMode = "dark";
        }
        if (legacy && typeof legacy.tintId === "string") {
          store.setItem(
            "moazik.tints",
            JSON.stringify({
              "basic-light": legacy.tintId,
              "basic-dark": legacy.tintId,
            }),
          );
        }
      } catch (error) {}
    }

    var themeId = store.getItem("moazik.theme-id");
    if (THEME_IDS.indexOf(themeId) === -1) {
      themeId = storedMode === "dark" ? "basic-dark" : "basic-light";
    }

    var tints = {};
    try {
      tints = JSON.parse(store.getItem("moazik.tints") || "{}") || {};
    } catch (error) {}

    if (tints.light && tints.dark && !tints["basic-light"] && !tints["basic-dark"]) {
      tints["basic-light"] = tints.light;
      tints["basic-dark"] = tints.dark;
    }

    var tint = tints[themeId];
    if (typeof tint !== "string") {
      tint = DEFAULT_TINTS[themeId];
    }

    var mode = THEME_MODES[themeId] || (storedMode === "dark" ? "dark" : "light");
    var root = document.documentElement;

    store.setItem("moazik.theme", mode);
    root.dataset.theme = themeId;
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
    <html
      className="light"
      data-theme="basic-light"
      data-tint="sage"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
