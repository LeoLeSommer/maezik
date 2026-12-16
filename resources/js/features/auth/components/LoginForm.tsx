"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { Link, router, useForm, usePage } from "@inertiajs/react";
import { cn } from "cn";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  completeCodeSubmission,
  getLoginNotice,
  LOGIN_CODE_LENGTH,
} from "@/features/auth/helpers/login";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import useReducedMotion from "@/shared/hooks/useReducedMotion";

import AuthShell from "./AuthShell";

const STEP_FADE_MS = 240;
const RESENT_RESET_MS = 3000;
const CODE_SLOTS = Array.from(
  { length: LOGIN_CODE_LENGTH },
  (_, index) => index,
);

export default function LoginForm({
  googleEnabled = false,
}: {
  googleEnabled?: boolean;
}) {
  const { t } = useTranslation();
  const page = usePage();
  const reducedMotion = useReducedMotion();
  const { data, setData, post, processing, errors } = useForm({ email: "" });
  const codeForm = useForm({ code: "" });
  const {
    sent,
    error,
    email: sentEmail,
  } = getLoginNotice(page.flash as Record<string, unknown> | undefined);
  const [step, setStep] = useState<"email" | "sent">(sent ? "sent" : "email");
  const [leaving, setLeaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (!sent) {
      setLeaving(false);
      if (step !== "email") {
        setStep("email");
      }
      return;
    }

    if (step !== "email") {
      return;
    }

    if (reducedMotion) {
      setStep("sent");
      return;
    }

    setLeaving(true);
    const timer = setTimeout(() => {
      setStep("sent");
      setLeaving(false);
    }, STEP_FADE_MS);

    return () => clearTimeout(timer);
  }, [sent, step, reducedMotion]);

  useEffect(() => {
    if (!resent) {
      return;
    }

    const timer = setTimeout(() => setResent(false), RESENT_RESET_MS);

    return () => clearTimeout(timer);
  }, [resent]);

  const email = sentEmail ?? data.email;
  const code = codeForm.data.code;
  const codeError = error ?? codeForm.errors.code ?? null;
  const visibleCodeError = code === "" ? codeError : null;

  const resend = () => {
    if (!email || resending) {
      return;
    }

    setResending(true);
    setResent(false);
    router.post(
      "/login",
      { email },
      {
        preserveState: true,
        preserveScroll: true,
        onSuccess: () => setResent(true),
        onFinish: () => setResending(false),
      },
    );
  };

  const submitCode = (value: string) => {
    const payload = completeCodeSubmission(value, email);
    if (!payload || codeForm.processing) {
      return;
    }

    codeForm.transform(() => payload);
    codeForm.post("/login/code", {
      preserveState: true,
      preserveScroll: true,
      onSuccess: (responsePage) => {
        const flash = responsePage.flash as Record<string, unknown> | undefined;
        const flashError =
          typeof flash?.error === "string" && flash.error.trim() !== "";
        if (flashError || Object.keys(responsePage.props.errors).length > 0) {
          codeForm.setData("code", "");
        }
      },
    });
  };

  if (sent && step === "sent") {
    return (
      <AuthShell
        backHref="/login"
        backLabel={t("login.back")}
        description={t("login.sentMessage")}
        key="sent"
        title={t("login.sentTitle")}
      >
        <form
          className="auth-field flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            submitCode(code);
          }}
        >
          {visibleCodeError ? (
            <Alert variant="destructive">
              <AlertDescription>{visibleCodeError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-2 text-left">
            <Label
              className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase"
              htmlFor="sign-in-code"
            >
              {t("login.codeLabel")}
            </Label>
            <OTPField.Root
              autoComplete="one-time-code"
              className="flex items-center justify-between gap-2"
              disabled={codeForm.processing}
              id="sign-in-code"
              length={LOGIN_CODE_LENGTH}
              onValueChange={(value) => codeForm.setData("code", value)}
              onValueComplete={(value) => submitCode(value)}
              value={code}
            >
              {CODE_SLOTS.map((index) => (
                <OTPField.Input
                  aria-invalid={visibleCodeError ? true : undefined}
                  className="size-11 rounded-xl border border-input bg-transparent text-center text-lg font-medium text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:size-12"
                  key={index}
                />
              ))}
            </OTPField.Root>
          </div>

          <Button
            className="h-11 w-full rounded-2xl text-sm"
            disabled={resending || !email}
            onClick={resend}
            type="button"
            variant="outline"
          >
            <RefreshCw
              aria-hidden="true"
              className={resending ? "motion-safe:animate-spin" : undefined}
            />
            {resending
              ? t("login.resending")
              : resent
                ? t("login.resent")
                : t("login.resend")}
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      className={cn(leaving && "auth-step-leaving")}
      key="email"
      title={t("login.title")}
    >
      <div className="flex flex-col gap-5">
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

        {googleEnabled ? (
          <Link
            className={cn(
              buttonVariants({ variant: "outline" }),
              "auth-field h-11 w-full rounded-2xl text-sm",
            )}
            href="/auth/google/redirect"
          >
            {t("login.continueWithGoogle")}
          </Link>
        ) : null}
      </div>
    </AuthShell>
  );
}
