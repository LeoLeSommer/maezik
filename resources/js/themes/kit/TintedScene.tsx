"use client";

import type { ThemeSceneProps } from "@/themes/themeUiTypes";

export type TintedSceneProps = ThemeSceneProps & {
  layers: readonly string[];
};

export default function TintedScene({ layers }: TintedSceneProps) {
  return (
    <>
      {layers.map((layer) => (
        <span aria-hidden className={layer} key={layer} />
      ))}
    </>
  );
}
