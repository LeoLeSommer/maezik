import { afterEach, describe, expect, it, vi } from "vitest";

import { createWallpaperPreview } from "@/shared/helpers/wallpaperPreview";

describe("createWallpaperPreview", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("creates an object URL and revokes it once on release", () => {
    const createObjectURL = vi.fn(() => "blob:wallpaper");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });

    const preview = createWallpaperPreview(new Blob(["image"]));

    expect(preview.url).toBe("blob:wallpaper");
    expect(createObjectURL).toHaveBeenCalledTimes(1);

    preview.release();
    preview.release();

    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:wallpaper");
  });
});
