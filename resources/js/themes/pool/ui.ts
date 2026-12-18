import type { ThemeUi } from "@/themes/themeUiTypes";

import PoolCardDecoration from "./CardDecoration";
import PoolPreview from "./Preview";
import PoolProfileDecoration from "./ProfileDecoration";
import PoolScene from "./Scene";

const ui = {
  Scene: PoolScene,
  Preview: PoolPreview,
  ProfileDecoration: PoolProfileDecoration,
  CardDecoration: PoolCardDecoration,
} satisfies ThemeUi;

export default ui;
