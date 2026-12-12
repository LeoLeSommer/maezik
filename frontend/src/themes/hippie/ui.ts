import type { ThemeUi } from "@/themes/themeUiTypes";

import HippiePreview from "./Preview";
import HippieProfileDecoration from "./ProfileDecoration";
import HippieScene from "./Scene";

const ui = {
  Scene: HippieScene,
  Preview: HippiePreview,
  ProfileDecoration: HippieProfileDecoration,
} satisfies ThemeUi;

export default ui;
