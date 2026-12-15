"use client";

import { Link, useForm, usePage } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getLoginNotice } from "@/features/auth/helpers/login";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import AuthShell from "./AuthShell";

export default function LoginForm() {
  const { t } = useTranslation();
  const page = usePage();
  const { data, setData, post, processing, errors } = useForm({ email: "" });
  const { sent, error } = getLoginNotice(
    page.flash as Record<string, unknown> | undefined,
  );

  if (sent) {
    return (
      <AuthShell
        animate={false}
        description={t("login.sentMessage")}
        title={t("login.sentTitle")}
      >
        <Link
          className="text-sm font-medium text-foreground underline underline-offset-4"
          href="/login"
        >
          {t("login.useAnotherEmail")}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t("login.title")}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          post("/login");
        }}
      >
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="auth-field flex flex-col gap-2 text-left">
          <Label
            className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase"
            htmlFor="email"
          >
            {t("login.emailLabel")}
          </Label>
          <div className="relative">
            <Input
              aria-invalid={errors.email ? true : undefined}
              autoComplete="email"
              className="h-12 rounded-2xl bg-transparent pr-14 pl-4 text-base md:text-base"
              id="email"
              name="email"
              onChange={(event) => setData("email", event.target.value)}
              placeholder={t("login.emailPlaceholder")}
              type="email"
              value={data.email}
            />
            <Button
              aria-label={t("login.submit")}
              className="absolute top-1/2 right-1.5 size-9 -translate-y-1/2 rounded-[10px]"
              disabled={processing}
              size="icon"
              type="submit"
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
          {errors.email ? (
            <p className="text-sm text-destructive">{errors.email}</p>
          ) : null}
        </div>
      </form>
    </AuthShell>
  );
}
