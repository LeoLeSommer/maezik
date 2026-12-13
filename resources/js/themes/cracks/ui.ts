import { createTintedThemeUi } from "@/themes/kit/tintedThemeUi";

const ui = createTintedThemeUi({
  layers: ["ambience-cracks", "ambience-cracks-accent", "ambience-grain"],
  previewTexture: "theme-preview-cracks",
  profileTexture: "theme-profile-cracks",
});

export default ui;
