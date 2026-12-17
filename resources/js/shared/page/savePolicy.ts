import type { SaveResult } from "./pageApi";

export type SaveState = "saved" | "saving" | "error" | "conflict" | "invalid";

export type SaveAttempt = SaveResult | { status: "error" };

export type SaveAttemptPolicy = {
  dirty: boolean;
  saveState: SaveState | null;
  autoRetry: boolean;
  redirectTo: string | null;
};

export function saveAttemptPolicy(attempt: SaveAttempt): SaveAttemptPolicy {
  switch (attempt.status) {
    case "saved":
      return {
        dirty: false,
        saveState: "saved",
        autoRetry: false,
        redirectTo: null,
      };
    case "unauthenticated":
      return {
        dirty: false,
        saveState: null,
        autoRetry: false,
        redirectTo: "/login",
      };
    case "conflict":
      return {
        dirty: false,
        saveState: "conflict",
        autoRetry: false,
        redirectTo: null,
      };
    case "invalid":
      return {
        dirty: true,
        saveState: "invalid",
        autoRetry: false,
        redirectTo: null,
      };
    case "error":
      return {
        dirty: true,
        saveState: "error",
        autoRetry: true,
        redirectTo: null,
      };
  }
}

export function canRetryExplicitly(saveState: SaveState): boolean {
  return saveState === "error" || saveState === "invalid";
}
