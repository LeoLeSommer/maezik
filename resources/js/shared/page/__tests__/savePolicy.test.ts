import { describe, expect, it } from "vitest";

import {
  canRetryExplicitly,
  saveAttemptPolicy,
} from "@/shared/page/savePolicy";

describe("saveAttemptPolicy", () => {
  it("stops automatic retries on an invalid document while keeping it dirty", () => {
    const policy = saveAttemptPolicy({
      status: "invalid",
      errors: ["theme.themeId: premium required"],
    });

    expect(policy).toEqual({
      dirty: true,
      saveState: "invalid",
      autoRetry: false,
      redirectTo: null,
    });
    expect(canRetryExplicitly("invalid")).toBe(true);
  });

  it("keeps the automatic retry for transient save errors", () => {
    const policy = saveAttemptPolicy({ status: "error" });

    expect(policy).toEqual({
      dirty: true,
      saveState: "error",
      autoRetry: true,
      redirectTo: null,
    });
    expect(canRetryExplicitly("error")).toBe(true);
  });

  it("does not retry conflicts and redirects expired sessions", () => {
    expect(saveAttemptPolicy({ status: "conflict" })).toEqual({
      dirty: false,
      saveState: "conflict",
      autoRetry: false,
      redirectTo: null,
    });
    expect(saveAttemptPolicy({ status: "unauthenticated" })).toEqual({
      dirty: false,
      saveState: null,
      autoRetry: false,
      redirectTo: "/login",
    });
    expect(saveAttemptPolicy({ status: "saved", revision: 3 })).toEqual({
      dirty: false,
      saveState: "saved",
      autoRetry: false,
      redirectTo: null,
    });
  });
});
