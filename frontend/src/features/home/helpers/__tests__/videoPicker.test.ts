import * as ImagePicker from "expo-image-picker";

import { persistVideo } from "@/features/home/helpers/persistVideo";
import { pickVideoAsync } from "@/features/home/helpers/videoPicker";

jest.mock("expo-image-picker", () => ({
  PermissionStatus: {
    DENIED: "denied",
    GRANTED: "granted",
    UNDETERMINED: "undetermined",
  },
  launchImageLibraryAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
}));

jest.mock("@/features/home/helpers/persistVideo", () => ({
  persistVideo: jest.fn(),
}));

const requestPermission = jest.mocked(
  ImagePicker.requestMediaLibraryPermissionsAsync,
);
const launchLibrary = jest.mocked(ImagePicker.launchImageLibraryAsync);
const persist = jest.mocked(persistVideo);

function permission(
  granted: boolean,
): ImagePicker.MediaLibraryPermissionResponse {
  return {
    canAskAgain: true,
    expires: "never",
    granted,
    status: granted
      ? ImagePicker.PermissionStatus.GRANTED
      : ImagePicker.PermissionStatus.DENIED,
  };
}

function videoResult(
  fileName: string | null,
): ImagePicker.ImagePickerSuccessResult {
  return {
    assets: [
      {
        duration: 12_000,
        fileName,
        height: 1080,
        type: "video",
        uri: "file:///cache/clip.mp4",
        width: 1920,
      },
    ],
    canceled: false,
  };
}

describe("pickVideoAsync", () => {
  it("returns null when the permission is denied", async () => {
    requestPermission.mockResolvedValue(permission(false));

    await expect(pickVideoAsync()).resolves.toBeNull();
    expect(launchLibrary).not.toHaveBeenCalled();
  });

  it("returns null when the picker is canceled", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue({ assets: null, canceled: true });

    await expect(pickVideoAsync()).resolves.toBeNull();
    expect(persist).not.toHaveBeenCalled();
  });

  it("returns null when no asset is selected", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue({ assets: [], canceled: false });

    await expect(pickVideoAsync()).resolves.toBeNull();
  });

  it("persists the picked video and returns its uri", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue(videoResult("clip.mp4"));
    persist.mockResolvedValue("file:///documents/videos/clip.mp4");

    await expect(pickVideoAsync()).resolves.toEqual({
      uri: "file:///documents/videos/clip.mp4",
    });
    expect(launchLibrary).toHaveBeenCalledWith({
      mediaTypes: ["videos"],
      quality: 1,
    });
    expect(persist).toHaveBeenCalledWith("file:///cache/clip.mp4", "clip.mp4");
  });

  it("falls back to a default file name", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue(videoResult(null));
    persist.mockResolvedValue("file:///documents/videos/video.mp4");

    await pickVideoAsync();

    expect(persist).toHaveBeenCalledWith("file:///cache/clip.mp4", "video.mp4");
  });
});
