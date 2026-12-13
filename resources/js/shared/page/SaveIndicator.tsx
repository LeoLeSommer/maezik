"use client";

import { useTranslation } from "react-i18next";

import { usePageDocument } from "@/shared/page/PageDocumentProvider";

export default function SaveIndicator() {
  const { saveState, retry } = usePageDocument();
  const { t } = useTranslation();

  if (saveState === "saved") {
    return null;
  }

  const failed = saveState === "error" || saveState === "conflict";

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-lg"
    >
      <span>{t(`page.${saveState}`)}</span>

      {failed ? (
        <button
          className="font-medium text-foreground underline underline-offset-4"
          onClick={
            saveState === "error"
              ? retry
              : () => {
                  window.location.reload();
                }
          }
          type="button"
        >
          {t(saveState === "error" ? "page.retry" : "page.reload")}
        </button>
      ) : null}
    </div>
  );
}
