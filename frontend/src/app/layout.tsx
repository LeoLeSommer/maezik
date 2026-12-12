import type { Metadata } from "next";

import Providers from "@/shared/components/Providers";
import { DEFAULT_TINTS, THEMES } from "@/shared/helpers/themeTokens";

import "./globals.css";

export const metadata: Metadata = {
  title: "Moazik",
  description: "A personalized grid of widgets.",
  icons: { icon: "/favicon.png" },
};

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var THEME_IDS = ${JSON.stringify(THEMES.map((theme) => theme.id))};
    var FIXED_THEME_MODES = ${JSON.stringify(
      Object.fromEntries(
        THEMES.filter((theme) => theme.mode !== null).map(
          (theme) => [theme.id, theme.mode] as const,
        ),
      ),
    )};
    var TINT_THEMES = ${JSON.stringify(
      THEMES.filter((theme) => theme.tint !== null).map((theme) => theme.id),
    )};
    var DEFAULT_TINTS = ${JSON.stringify(DEFAULT_TINTS)};
    var store = localStorage;
    var rawThemeId = store.getItem("moazik.theme-id");
    var legacyMode =
      rawThemeId === "basic-dark"
        ? "dark"
        : rawThemeId === "basic-light"
          ? "light"
          : null;

    var rawLegacyTheme = store.getItem("moazik.theme");

    if (rawLegacyTheme && rawLegacyTheme.charAt(0) === "{") {
      try {
        var legacy = JSON.parse(rawLegacyTheme);

        if (legacy && legacy.themeId === "basic-dark") {
          legacyMode = "dark";
        }

        if (legacy && legacy.themeId === "basic-light") {
          legacyMode = "light";
        }

        if (legacy && typeof legacy.tintId === "string") {
          store.setItem("moazik.tints", JSON.stringify({ basic: legacy.tintId }));
        }
      } catch (error) {}
    }

    var themeId =
      rawThemeId === "basic-light" || rawThemeId === "basic-dark"
        ? "basic"
        : rawThemeId;

    if (THEME_IDS.indexOf(themeId) === -1) {
      themeId = "basic";
    }

    var rawMode = store.getItem("moazik.theme-mode");
    var preferredMode =
      rawMode === "light" || rawMode === "dark"
        ? rawMode
        : legacyMode || "light";

    var tints = {};

    try {
      tints = JSON.parse(store.getItem("moazik.tints") || "{}") || {};
    } catch (error) {}

    var tint = null;

    if (TINT_THEMES.indexOf(themeId) !== -1) {
      tint = tints[themeId];

      if (typeof tint !== "string") {
        var legacyKeys =
          preferredMode === "dark"
            ? ["basic-dark", "basic-light"]
            : ["basic-light", "basic-dark"];

        for (var index = 0; index < legacyKeys.length; index += 1) {
          var legacyTint = tints[legacyKeys[index]];

          if (typeof legacyTint === "string") {
            tint = legacyTint;
            break;
          }
        }
      }

      if (
        typeof tint !== "string" &&
        typeof tints.light === "string" &&
        typeof tints.dark === "string"
      ) {
        tint = preferredMode === "dark" ? tints.dark : tints.light;
      }

      if (typeof tint !== "string") {
        tint = DEFAULT_TINTS[themeId];
      }
    }

    var mode = FIXED_THEME_MODES[themeId] || preferredMode;
    var root = document.documentElement;

    store.setItem("moazik.theme", mode);
    store.setItem("moazik.theme-mode", preferredMode);
    root.dataset.theme = themeId;

    if (typeof tint === "string") {
      root.dataset.tint = tint;
    } else {
      delete root.dataset.tint;
    }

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
      data-theme="basic"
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
