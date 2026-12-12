"use client";

import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import { POP_PUNK_SCHEMES } from "@/themes/pop-punk/palette";
import PopPunkSymbolIcon from "@/themes/pop-punk/PopPunkSymbolIcon";
import { POP_PUNK_VISUALS } from "@/themes/pop-punk/visuals";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

export default function PopPunkPreview({ colors }: ThemePreviewProps) {
  const { preview } = POP_PUNK_VISUALS;

  return (
    <>
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundColor: colors.background,
          backgroundImage: preview.backdrop(),
        }}
      />
      <span
        aria-hidden
        className={preview.stripe.className}
        style={{ backgroundImage: preview.stripe.backgroundImage }}
      />
      <span
        aria-hidden
        className={preview.texture.className}
        style={{ color: preview.texture.color() }}
      />

      {preview.symbols.map((symbol) => (
        <PopPunkSymbolIcon
          aria-hidden
          className={symbol.className}
          key={`${symbol.kind}-${symbol.className}`}
          kind={symbol.kind}
          palette={POP_PUNK_SCHEMES[symbol.scheme]}
        />
      ))}

      <PreviewMockCard
        boxShadow={preview.card.boxShadow}
        colors={colors}
        textureClassName={preview.card.texture.className}
        textureColor={preview.card.texture.color()}
      />
    </>
  );
}
