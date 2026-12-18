import type { ThemeUi } from "@/themes/themeUiTypes";

import SakuraCardDecoration from "./CardDecoration";
import SakuraPreview from "./Preview";
import SakuraProfileDecoration from "./ProfileDecoration";
import SakuraScene from "./Scene";

const ui = {
  Scene: SakuraScene,
  Preview: SakuraPreview,
  ProfileDecoration: SakuraProfileDecoration,
  CardDecoration: SakuraCardDecoration,
} satisfies ThemeUi;

export default ui;
