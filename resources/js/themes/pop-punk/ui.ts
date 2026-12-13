import type { ThemeUi } from "@/themes/themeUiTypes";

import PopPunkPreview from "./Preview";
import PopPunkProfileDecoration from "./ProfileDecoration";
import PopPunkScene from "./Scene";

const ui = {
  Scene: PopPunkScene,
  Preview: PopPunkPreview,
  ProfileDecoration: PopPunkProfileDecoration,
} satisfies ThemeUi;

export default ui;
