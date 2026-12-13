import { detectLanguage } from "@/i18n";

describe("detectLanguage", () => {
  it("picks the first supported browser language", () => {
    expect(detectLanguage(["fr-FR", "en-US"])).toBe("fr");
    expect(detectLanguage(["de-DE", "en-GB"])).toBe("en");
  });

  it("falls back to English for unsupported languages", () => {
    expect(detectLanguage(["de-DE", "es-ES"])).toBe("en");
    expect(detectLanguage([])).toBe("en");
  });

  it("ignores empty candidates", () => {
    expect(detectLanguage([undefined, "", "fr-CA"])).toBe("fr");
  });
});
