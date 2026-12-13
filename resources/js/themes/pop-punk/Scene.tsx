"use client";

import SymbolCloud from "@/themes/kit/SymbolCloud";
import { POP_PUNK_SCHEMES } from "@/themes/pop-punk/palette";
import PopPunkSymbolIcon from "@/themes/pop-punk/PopPunkSymbolIcon";
import { POP_PUNK_VISUALS } from "@/themes/pop-punk/visuals";
import type { ThemeSceneProps } from "@/themes/themeUiTypes";

export default function PopPunkScene({ compact }: ThemeSceneProps) {
  return (
    <>
      {POP_PUNK_VISUALS.layers.map((layer) => (
        <span aria-hidden className={layer} key={layer} />
      ))}

      <SymbolCloud
        compact={compact}
        motionClassName={(symbol) => `theme-pop-${symbol.motion ?? "drift"}`}
        renderGlyph={(symbol, className) => (
          <PopPunkSymbolIcon
            className={className}
            kind={symbol.kind}
            palette={POP_PUNK_SCHEMES[symbol.scheme]}
          />
        )}
        symbols={POP_PUNK_VISUALS.symbols}
      />
    </>
  );
}
