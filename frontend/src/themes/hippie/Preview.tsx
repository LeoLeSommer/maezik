"use client";

import HippieSymbolIcon from "@/themes/hippie/HippieSymbolIcon";
import { HIPPIE_SCHEMES } from "@/themes/hippie/palette";
import { HIPPIE_VISUALS } from "@/themes/hippie/visuals";
import PreviewMockCard from "@/themes/kit/PreviewMockCard";
import type { ThemePreviewProps } from "@/themes/themeUiTypes";

export default function HippiePreview({ colors }: ThemePreviewProps) {
  const { preview } = HIPPIE_VISUALS;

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

      {preview.symbols.map((symbol) => (
        <HippieSymbolIcon
          aria-hidden
          className={symbol.className}
          key={`${symbol.kind}-${symbol.className}`}
          kind={symbol.kind}
          palette={HIPPIE_SCHEMES[symbol.scheme]}
        />
      ))}

      <PreviewMockCard
        backgroundColor={preview.card.backgroundColor()}
        boxShadow={preview.card.boxShadow}
        colors={colors}
        textureClassName={preview.card.texture.className}
        textureColor={preview.card.texture.color()}
      />
    </>
  );
}
