"use client";

import { Link } from "@inertiajs/react";
import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import { buttonVariants } from "@/shared/components/ui/button";

export type PremiumPreviewBannerProps = {
  active: boolean;
};

export default function PremiumPreviewBanner({
  active,
}: PremiumPreviewBannerProps) {
  const { t } = useTranslation();

  if (!active) {
    return null;
  }

  return (
    <div
      className="flex flex-col gap-2 border-b border-border bg-primary/10 px-5 py-3"
      role="status"
    >
      <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
        <Lock aria-hidden className="size-3" />
        {t("theme.previewBanner")}
      </p>

      <Link
        className={buttonVariants({ className: "w-full", size: "sm" })}
        href="/premium"
      >
        {t("theme.previewUnlock", { price: t("premium.price.monthly") })}
      </Link>
    </div>
  );
}
