import { pickVideoAsync } from "@/features/home/widgets/video/videoPicker";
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

describe("pickVideoAsync", () => {
  beforeEach(() => {
    pick.mockReset();
    save.mockReset();
  });

  it("returns null when no file is picked", async () => {
    pick.mockResolvedValue(null);

    await expect(pickVideoAsync()).resolves.toBeNull();
    expect(pick).toHaveBeenCalledWith("video/*");
    expect(save).not.toHaveBeenCalled();
  });

  it("stores the picked video and returns its reference", async () => {
    const file = { name: "clip.mp4", type: "video/mp4" } as File;

    pick.mockResolvedValue(file);
    save.mockResolvedValue("idb:clip");

    await expect(pickVideoAsync()).resolves.toEqual({ uri: "idb:clip" });
    expect(save).toHaveBeenCalledWith(file);
  });

  it("returns null when the media cannot be stored", async () => {
    pick.mockResolvedValue({ name: "clip.mp4" } as File);
    save.mockResolvedValue("");

    await expect(pickVideoAsync()).resolves.toBeNull();
  });
});
