"use client";

import { Link } from "@inertiajs/react";
import { useTranslation } from "react-i18next";

import { buttonVariants } from "@/shared/components/ui/button";

export default function LandingContent({
  dashboardHref,
}: {
  dashboardHref: string | null;
}) {
  const { t } = useTranslation();

  return (
    <main className="relative z-10 flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-4 py-10 text-center text-foreground">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight">
          {t("landing.title")}
        </h1>
        <p className="text-lg font-medium text-muted-foreground">
          {t("landing.tagline")}
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("landing.description")}
        </p>
      </div>

      <Link
        className={buttonVariants({ size: "lg" })}
        href={dashboardHref ?? "/login"}
      >
        {t(dashboardHref ? "landing.dashboard" : "landing.signIn")}
      </Link>

      <Link
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        href="/premium"
      >
        {t("landing.premium")}
      </Link>
    </main>
  );
}
