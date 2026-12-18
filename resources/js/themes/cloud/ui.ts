import type { ThemeUi } from "@/themes/themeUiTypes";

import CloudCardDecoration from "./CardDecoration";
import CloudPreview from "./Preview";
import CloudProfileDecoration from "./ProfileDecoration";
import CloudScene from "./Scene";

const ui = {
  Scene: CloudScene,
  Preview: CloudPreview,
  ProfileDecoration: CloudProfileDecoration,
  CardDecoration: CloudCardDecoration,
} satisfies ThemeUi;

export default ui;
