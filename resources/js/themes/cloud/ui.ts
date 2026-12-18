import type { ThemeUi } from "@/themes/themeUiTypes";

import CloudPreview from "./Preview";
import CloudProfileDecoration from "./ProfileDecoration";
import CloudScene from "./Scene";

const ui = {
  Scene: CloudScene,
  Preview: CloudPreview,
  ProfileDecoration: CloudProfileDecoration,
} satisfies ThemeUi;

export default ui;
