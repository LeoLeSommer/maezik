"use client";

import { POP_PUNK_SCHEMES } from "@/themes/pop-punk/palette";
import PopPunkSymbolIcon from "@/themes/pop-punk/PopPunkSymbolIcon";
import { POP_PUNK_VISUALS } from "@/themes/pop-punk/visuals";

export default function PopPunkProfileDecoration() {
  const { profile } = POP_PUNK_VISUALS;

  return (
    <>
      {profile.symbols.map((symbol) => (
        <PopPunkSymbolIcon
          aria-hidden
          className={symbol.className}
          key={`${symbol.kind}-${symbol.className}`}
          kind={symbol.kind}
          palette={POP_PUNK_SCHEMES[symbol.scheme]}
        />
      ))}

      {profile.stripe ? (
        <span
          aria-hidden
          className="theme-profile-stripe pointer-events-none absolute inset-x-0 bottom-0 h-3"
        />
      ) : null}
    </>
  );
}
