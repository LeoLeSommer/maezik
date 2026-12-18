import type { ThemeUi } from "@/themes/themeUiTypes";

import BeachCardDecoration from "./CardDecoration";
import BeachPreview from "./Preview";
import BeachScene from "./Scene";

const ui = {
  Scene: BeachScene,
  Preview: BeachPreview,
  CardDecoration: BeachCardDecoration,
} satisfies ThemeUi;

export default ui;
