import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  file: null as File | null,
  saveMedia: vi.fn(),
}));

vi.mock("@/lib/dom/pickFile", () => ({
  pickFile: vi.fn(async () => state.file),
}));

vi.mock("@/lib/storage/mediaStore", () => ({
  saveMedia: state.saveMedia,
}));

import { pickWallpaperPreviewAsync } from "@/features/home/helpers/wallpaperPicker";

describe("pickWallpaperPreviewAsync", () => {
  beforeEach(() => {
    state.file = null;
    state.saveMedia.mockClear();
  });

  it("returns the local file without uploading it", async () => {
    const file = new File(["image"], "wallpaper.png", { type: "image/png" });
    state.file = file;

    await expect(pickWallpaperPreviewAsync()).resolves.toBe(file);
    expect(state.saveMedia).not.toHaveBeenCalled();
  });
});
