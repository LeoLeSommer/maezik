"use client";

import HippieSymbolIcon from "@/themes/hippie/HippieSymbolIcon";
import { HIPPIE_SCHEMES } from "@/themes/hippie/palette";
import { HIPPIE_VISUALS } from "@/themes/hippie/visuals";
import SymbolCloud from "@/themes/kit/SymbolCloud";
import { symbolImageUrl } from "@/themes/kit/symbolImage";
import type { ThemeSceneProps } from "@/themes/themeUiTypes";

export default function HippieScene({ compact }: ThemeSceneProps) {
  return (
    <>
      {HIPPIE_VISUALS.layers.map((layer) => (
        <span aria-hidden className={layer} key={layer} />
      ))}

      <SymbolCloud
        compact={compact}
        glyphImage={(symbol) =>
          symbolImageUrl(
            `${symbol.kind}:${symbol.scheme}`,
            <HippieSymbolIcon
              kind={symbol.kind}
              palette={HIPPIE_SCHEMES[symbol.scheme]}
            />,
          )
        }
        motionClassName={(symbol) => `theme-hippie-${symbol.motion ?? "float"}`}
        symbols={HIPPIE_VISUALS.symbols}
      />
    </>
  );
}
