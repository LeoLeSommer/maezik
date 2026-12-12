import { pickWallpaperAsync } from "@/features/home/helpers/wallpaperPicker";
import { pickFile } from "@/lib/dom/pickFile";
import { saveMedia } from "@/lib/storage/mediaStore";

jest.mock("@/lib/dom/pickFile", () => ({
  pickFile: jest.fn(),
}));

jest.mock("@/lib/storage/mediaStore", () => ({
  saveMedia: jest.fn(),
}));

const pick = jest.mocked(pickFile);
const save = jest.mocked(saveMedia);

describe("pickWallpaperAsync", () => {
  beforeEach(() => {
    pick.mockReset();
    save.mockReset();
  });

  it("returns null when no file is picked", async () => {
    pick.mockResolvedValue(null);

    await expect(pickWallpaperAsync()).resolves.toBeNull();
    expect(pick).toHaveBeenCalledWith("image/*");
    expect(save).not.toHaveBeenCalled();
  });

  it("stores the picked image and returns its reference", async () => {
    const file = { name: "wallpaper.png", type: "image/png" } as File;

    pick.mockResolvedValue(file);
    save.mockResolvedValue("idb:wallpaper");

    await expect(pickWallpaperAsync()).resolves.toEqual({
      uri: "idb:wallpaper",
    });
    expect(save).toHaveBeenCalledWith(file);
  });

  it("returns null when the media cannot be stored", async () => {
    pick.mockResolvedValue({ name: "wallpaper.png" } as File);
    save.mockResolvedValue("");

    await expect(pickWallpaperAsync()).resolves.toBeNull();
  });
});
