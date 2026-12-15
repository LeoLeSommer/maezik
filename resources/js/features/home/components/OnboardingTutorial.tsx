"use client";

import { Plus, UserRound } from "lucide-react";
import { useReducer } from "react";
import { useTranslation } from "react-i18next";

import {
  INITIAL_ONBOARDING_STATE,
  onboardingReducer,
  validateProfileName,
  type ProfileNameError,
} from "@/features/home/helpers/onboarding";
import ThemeProfileDecoration from "@/shared/components/theme/ThemeProfileDecoration";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";

const SLOT_CLASSNAME =
  "theme-slot flex aspect-square w-full cursor-pointer items-center justify-center rounded-3xl border-2 border-dashed border-primary/25 bg-primary/5 transition hover:border-primary/40 hover:bg-primary/10 active:scale-[0.98]";

export type OnboardingTutorialProps = {
  compact: boolean;
  onSave: (name: string) => Promise<boolean>;
  onDone: () => void;
};

export default function OnboardingTutorial({
  compact,
  onSave,
  onDone,
}: OnboardingTutorialProps) {
  const [state, dispatch] = useReducer(
    onboardingReducer,
    INITIAL_ONBOARDING_STATE,
  );

  if (state.step === "done") {
    return null;
  }

  if (state.step === "profile") {
    const error = state.touched ? validateProfileName(state.name) : null;

    return (
      <OnboardingProfileCard
        disabled={error !== null || state.submitting}
        error={error}
        name={state.name}
        onChange={(name) => dispatch({ type: "setName", name })}
        onConfirm={() => {
          if (validateProfileName(state.name) !== null) {
            dispatch({ type: "submitStart" });
            return;
          }

          dispatch({ type: "submitStart" });
          void onSave(state.name.trim()).then((saved) => {
            if (saved) {
              dispatch({ type: "completed" });
              onDone();
            } else {
              dispatch({ type: "submitFailure" });
            }
          });
        }}
        saveError={state.saveError}
        submitting={state.submitting}
      />
    );
  }

  return (
    <OnboardingAddSlot
      compact={compact}
      onOpenChange={(open) =>
        dispatch({ type: open ? "openMenu" : "closeMenu" })
      }
      onSelectProfile={() => dispatch({ type: "selectProfile" })}
      open={state.menuOpen}
    />
  );
}

export function OnboardingProfileEntry({ onSelect }: { onSelect: () => void }) {
  const { t } = useTranslation();

  return (
    <button
      className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-accent"
      data-onboarding-entry="profile"
      onClick={onSelect}
      type="button"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-surface-foreground">
        <UserRound aria-hidden size={20} strokeWidth={1.8} />
      </span>
      <span className="flex flex-1 flex-col">
        <span className="text-sm font-semibold text-foreground">
          {t("home.onboarding.profileLabel")}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("home.onboarding.profileHint")}
        </span>
      </span>
    </button>
  );
}

export type OnboardingAddSlotProps = {
  compact: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectProfile: () => void;
};

export function OnboardingAddSlot({
  compact,
  open,
  onOpenChange,
  onSelectProfile,
}: OnboardingAddSlotProps) {
  const { t } = useTranslation();
  const slotFace = (
    <span className="theme-slot-face flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Plus className="size-8" strokeWidth={1.5} />
    </span>
  );
  const profileEntry = <OnboardingProfileEntry onSelect={onSelectProfile} />;

  return (
    <div className="w-full" data-onboarding="add-widget">
      {compact ? (
        <>
          <button
            aria-label={t("home.widgets.common.addWidget")}
            className={SLOT_CLASSNAME}
            onClick={() => onOpenChange(true)}
            type="button"
          >
            {slotFace}
          </button>
          <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
              className="max-h-[90dvh] overflow-y-auto px-5 pb-8 pt-4"
              showCloseButton={false}
              side="bottom"
            >
              <SheetHeader>
                <SheetTitle>{t("home.widgets.common.addWidget")}</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col">{profileEntry}</div>
            </SheetContent>
          </Sheet>
        </>
      ) : (
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger
            render={
              <button
                aria-expanded={open}
                aria-label={t("home.widgets.common.addWidget")}
                className={SLOT_CLASSNAME}
                type="button"
              >
                {slotFace}
              </button>
            }
          />
          <PopoverContent align="start" className="w-80 p-2">
            {profileEntry}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

export type OnboardingProfileCardProps = {
  name: string;
  error: ProfileNameError | null;
  saveError: boolean;
  submitting: boolean;
  disabled: boolean;
  onChange: (name: string) => void;
  onConfirm: () => void;
};

export function OnboardingProfileCard({
  name,
  error,
  saveError,
  submitting,
  disabled,
  onChange,
  onConfirm,
}: OnboardingProfileCardProps) {
  const { t } = useTranslation();
  const errorMessage =
    error === "required"
      ? t("home.onboarding.nameRequired")
      : error === "tooLong"
        ? t("home.onboarding.nameTooLong")
        : null;

  return (
    <div className="relative w-full" data-onboarding="profile-card">
      <div className="theme-profile aspect-square w-full rounded-3xl bg-card shadow-md">
        <div className="theme-profile-surface relative flex h-full w-full flex-col overflow-hidden rounded-3xl bg-surface">
          <ThemeProfileDecoration />
          <form
            aria-busy={submitting}
            className="relative flex flex-1 flex-col items-center justify-center gap-4 px-6"
            onSubmit={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            <div className="theme-avatar relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-primary shadow-md">
              <UserRound
                className="size-9 text-primary-foreground"
                strokeWidth={1.8}
              />
            </div>
            <div className="flex w-full flex-col items-center gap-1.5">
              <input
                aria-describedby={
                  errorMessage ? "onboarding-name-error" : undefined
                }
                aria-invalid={error !== null}
                aria-label={t("home.onboarding.nameLabel")}
                className="w-full bg-transparent p-0 text-center text-xl font-bold text-foreground outline-none placeholder:text-muted-foreground"
                id="onboarding-name"
                onChange={(event) => onChange(event.target.value)}
                placeholder={t("home.onboarding.namePlaceholder")}
                type="text"
                value={name}
              />
              {errorMessage ? (
                <p
                  className="text-center text-xs text-destructive"
                  id="onboarding-name-error"
                  role="alert"
                >
                  {errorMessage}
                </p>
              ) : null}
              {saveError ? (
                <p
                  className="text-center text-xs text-destructive"
                  role="alert"
                >
                  {t("home.onboarding.saveError")}
                </p>
              ) : null}
            </div>
            <Button disabled={disabled} size="sm" type="submit">
              {t("home.onboarding.confirm")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
