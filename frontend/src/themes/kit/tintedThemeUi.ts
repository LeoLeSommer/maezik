import { createElement } from "react";

import type { ThemeUi } from "@/themes/themeUiTypes";

import TintedPreview from "./TintedPreview";
import TintedProfileDecoration from "./TintedProfileDecoration";
import TintedScene from "./TintedScene";

export type TintedThemeConfig = {
  layers: readonly string[];
  previewTexture: string;
  profileTexture: string;
};

export function createTintedThemeUi({
  layers,
  previewTexture,
  profileTexture,
}: TintedThemeConfig): ThemeUi {
  return {
    Scene: (props) => createElement(TintedScene, { ...props, layers }),
    Preview: (props) =>
      createElement(TintedPreview, {
        ...props,
        previewTexture,
        profileTexture,
      }),
    ProfileDecoration: (props) =>
      createElement(TintedProfileDecoration, {
        ...props,
        textureClassName: profileTexture,
      }),
  };
}
