import { pickAvatarAsync } from "@/features/home/helpers/avatarPicker";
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

describe("pickAvatarAsync", () => {
  beforeEach(() => {
    pick.mockReset();
    save.mockReset();
  });

  it("returns null when no file is picked", async () => {
    pick.mockResolvedValue(null);

    await expect(pickAvatarAsync()).resolves.toBeNull();
    expect(pick).toHaveBeenCalledWith("image/*");
    expect(save).not.toHaveBeenCalled();
  });

  it("stores the picked image and returns its reference", async () => {
    const file = { name: "avatar.png", type: "image/png" } as File;

    pick.mockResolvedValue(file);
    save.mockResolvedValue("idb:avatar");

    await expect(pickAvatarAsync()).resolves.toEqual({ uri: "idb:avatar" });
    expect(save).toHaveBeenCalledWith(file);
  });

  it("returns null when the media cannot be stored", async () => {
    pick.mockResolvedValue({ name: "avatar.png" } as File);
    save.mockResolvedValue("");

    await expect(pickAvatarAsync()).resolves.toBeNull();
  });
});
