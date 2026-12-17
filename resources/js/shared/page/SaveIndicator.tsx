"use client";

import { useTranslation } from "react-i18next";

import { usePageDocument } from "@/shared/page/PageDocumentProvider";
import { canRetryExplicitly } from "@/shared/page/savePolicy";

export default function SaveIndicator() {
  const { saveState, retry } = usePageDocument();
  const { t } = useTranslation();

  if (saveState === "saved") {
    return null;
  }

  const retryable = canRetryExplicitly(saveState);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-lg"
    >
      <span>{t(`page.${saveState}`)}</span>

      {retryable || saveState === "conflict" ? (
        <button
          className="font-medium text-foreground underline underline-offset-4"
          onClick={
            retryable
              ? retry
              : () => {
                  window.location.reload();
                }
          }
          type="button"
        >
          {t(retryable ? "page.retry" : "page.reload")}
        </button>
      ) : null}
    </div>
  );
}
