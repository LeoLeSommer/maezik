import { THEMES } from "@/themes/themeTokens";
import { loadThemeUi, THEME_UI_LOADERS } from "@/themes/themeUi";

const THEME_IDS = THEMES.map((theme) => theme.id);

describe("theme UI modules", () => {
  it.each(THEME_IDS)("loads the %s module", async (themeId) => {
    expect(THEME_UI_LOADERS[themeId]).toBeDefined();

    const ui = await loadThemeUi(themeId);

    expect(typeof ui.Preview).toBe("function");
  });

  it("caches loaded modules", async () => {
    const first = await loadThemeUi("basic");
    const second = await loadThemeUi("basic");

    expect(second).toBe(first);
  });
});
