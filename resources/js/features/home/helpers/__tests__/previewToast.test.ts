import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createPreviewToastTimer,
  isPreviewToastVisible,
  PREVIEW_TOAST_MS,
  previewToastKey,
} from "@/features/home/helpers/previewToast";

describe("previewToastKey", () => {
  it("derives a key from the previewed theme or wallpaper", () => {
    expect(previewToastKey(null, null)).toBeNull();
    expect(previewToastKey("hippie", null)).toBe("hippie|");
    expect(previewToastKey(null, "blob:wallpaper")).toBe("|blob:wallpaper");
    expect(previewToastKey("hippie", "blob:wallpaper")).toBe(
      "hippie|blob:wallpaper",
    );
  });
});

describe("isPreviewToastVisible", () => {
  it("hides the toast once its current preview key is dismissed", () => {
    expect(isPreviewToastVisible(null, null)).toBe(false);
    expect(isPreviewToastVisible("hippie|", null)).toBe(true);
    expect(isPreviewToastVisible("hippie|", "hippie|")).toBe(false);
    expect(isPreviewToastVisible("cracks|", "hippie|")).toBe(true);
  });
});

describe("createPreviewToastTimer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-dismisses after the delay and resets on each new preview", () => {
    vi.useFakeTimers();
    const expired = vi.fn();
    const timer = createPreviewToastTimer(expired);

    timer.arm("hippie|");
    vi.advanceTimersByTime(PREVIEW_TOAST_MS - 1);
    expect(expired).not.toHaveBeenCalled();

    timer.arm("cracks|");
    vi.advanceTimersByTime(PREVIEW_TOAST_MS - 1);
    expect(expired).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(expired).toHaveBeenCalledTimes(1);
    expect(expired).toHaveBeenCalledWith("cracks|");
  });

  it("cancels a pending dismissal", () => {
    vi.useFakeTimers();
    const expired = vi.fn();
    const timer = createPreviewToastTimer(expired);

    timer.arm("hippie|");
    timer.cancel();
    vi.advanceTimersByTime(PREVIEW_TOAST_MS + 100);

    expect(expired).not.toHaveBeenCalled();
  });
});
