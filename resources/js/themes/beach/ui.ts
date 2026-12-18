import type { ThemeUi } from "@/themes/themeUiTypes";

import BeachPreview from "./Preview";
import BeachScene from "./Scene";

const ui = {
  Scene: BeachScene,
  Preview: BeachPreview,
} satisfies ThemeUi;

export default ui;
