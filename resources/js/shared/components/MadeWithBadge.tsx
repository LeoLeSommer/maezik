"use client";

import { useTranslation } from "react-i18next";

export default function MadeWithBadge() {
  const { t } = useTranslation();

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-10 flex justify-center">
      <a
        className="chrome-neutral pointer-events-auto inline-flex items-center rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-card-foreground shadow-sm transition-colors hover:text-muted-foreground"
        href="/"
      >
        {t("footer.madeWith")}
      </a>
    </footer>
  );
}
