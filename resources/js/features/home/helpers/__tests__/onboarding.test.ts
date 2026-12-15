import { describe, expect, it, vi } from "vitest";

import {
  canConfirmProfileName,
  INITIAL_ONBOARDING_STATE,
  onboardingReducer,
  PROFILE_NAME_MAX_LENGTH,
  validateProfileName,
  type OnboardingState,
} from "@/features/home/helpers/onboarding";

describe("validateProfileName", () => {
  it("requires a non-empty name after trimming", () => {
    expect(validateProfileName("")).toBe("required");
    expect(validateProfileName("   ")).toBe("required");
    expect(validateProfileName("\t\n")).toBe("required");
  });

  it("rejects names longer than 200 characters", () => {
    expect(validateProfileName("a".repeat(PROFILE_NAME_MAX_LENGTH))).toBeNull();
    expect(validateProfileName("a".repeat(PROFILE_NAME_MAX_LENGTH + 1))).toBe(
      "tooLong",
    );
    expect(
      validateProfileName(`  ${"a".repeat(PROFILE_NAME_MAX_LENGTH)}  `),
    ).toBeNull();
  });

  it("accepts a valid name", () => {
    expect(validateProfileName("Taylor")).toBeNull();
    expect(canConfirmProfileName("Taylor")).toBe(true);
    expect(canConfirmProfileName("   ")).toBe(false);
  });
});

describe("onboarding flow", () => {
  function step(
    state: OnboardingState,
    action: Parameters<typeof onboardingReducer>[1],
  ): OnboardingState {
    return onboardingReducer(state, action);
  }

  it("opens the single-entry menu, shows the profile card and completes", async () => {
    let state = INITIAL_ONBOARDING_STATE;
    expect(state.step).toBe("slot");

    state = step(state, { type: "openMenu" });
    expect(state.menuOpen).toBe(true);

    state = step(state, { type: "selectProfile" });
    expect(state.step).toBe("profile");
    expect(state.menuOpen).toBe(false);
    expect(canConfirmProfileName(state.name)).toBe(false);

    state = step(state, { type: "setName", name: "   " });
    expect(validateProfileName(state.name)).toBe("required");
    expect(canConfirmProfileName(state.name)).toBe(false);

    state = step(state, { type: "submitStart" });
    expect(state.submitting).toBe(false);

    state = step(state, { type: "setName", name: "Taylor" });
    expect(canConfirmProfileName(state.name)).toBe(true);

    state = step(state, { type: "submitStart" });
    expect(state.submitting).toBe(true);

    const onSave = vi.fn().mockResolvedValue(true);
    if (await onSave(state.name.trim())) {
      state = step(state, { type: "completed" });
    }

    expect(onSave).toHaveBeenCalledWith("Taylor");
    expect(state.step).toBe("done");
  });

  it("keeps the card open and reports a failed save", () => {
    let state = step(INITIAL_ONBOARDING_STATE, { type: "selectProfile" });
    state = step(state, { type: "setName", name: "Taylor" });
    state = step(state, { type: "submitStart" });
    state = step(state, { type: "submitFailure" });

    expect(state.step).toBe("profile");
    expect(state.submitting).toBe(false);
    expect(state.saveError).toBe(true);
  });
});
