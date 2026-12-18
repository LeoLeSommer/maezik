import type { ThemeUi } from "@/themes/themeUiTypes";

import AquarellePreview from "./Preview";
import AquarelleScene from "./Scene";

const ui = {
  Scene: AquarelleScene,
  Preview: AquarellePreview,
} satisfies ThemeUi;

export default ui;
