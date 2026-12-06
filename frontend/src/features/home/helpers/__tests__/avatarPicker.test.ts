import * as ImagePicker from "expo-image-picker";

import { pickAvatarAsync } from "@/features/home/helpers/avatarPicker";
import { persistImage } from "@/features/home/helpers/persistImage";

jest.mock("expo-image-picker", () => ({
  PermissionStatus: {
    DENIED: "denied",
    GRANTED: "granted",
    UNDETERMINED: "undetermined",
  },
  launchImageLibraryAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
}));

jest.mock("@/features/home/helpers/persistImage", () => ({
  persistImage: jest.fn(),
}));

const requestPermission = jest.mocked(
  ImagePicker.requestMediaLibraryPermissionsAsync,
);
const launchLibrary = jest.mocked(ImagePicker.launchImageLibraryAsync);
const persist = jest.mocked(persistImage);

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

function imageResult(
  fileName: string | null,
): ImagePicker.ImagePickerSuccessResult {
  return {
    assets: [
      {
        fileName,
        height: 1024,
        type: "image",
        uri: "file:///cache/avatar.jpg",
        width: 1024,
      },
    ],
    canceled: false,
  };
}

describe("pickAvatarAsync", () => {
  it("returns null when the permission is denied", async () => {
    requestPermission.mockResolvedValue(permission(false));

    await expect(pickAvatarAsync()).resolves.toBeNull();
    expect(launchLibrary).not.toHaveBeenCalled();
  });

  it("returns null when the picker is canceled", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue({ assets: null, canceled: true });

    await expect(pickAvatarAsync()).resolves.toBeNull();
    expect(persist).not.toHaveBeenCalled();
  });

  it("returns null when no asset is selected", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue({ assets: [], canceled: false });

    await expect(pickAvatarAsync()).resolves.toBeNull();
  });

  it("persists the picked image and returns its uri", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue(imageResult("avatar.jpg"));
    persist.mockResolvedValue("file:///documents/images/avatar.jpg");

    await expect(pickAvatarAsync()).resolves.toEqual({
      uri: "file:///documents/images/avatar.jpg",
    });
    expect(launchLibrary).toHaveBeenCalledWith({
      mediaTypes: ["images"],
      quality: 0.7,
      base64: false,
    });
    expect(persist).toHaveBeenCalledWith(
      "file:///cache/avatar.jpg",
      "avatar.jpg",
    );
  });

  it("falls back to a default file name", async () => {
    requestPermission.mockResolvedValue(permission(true));
    launchLibrary.mockResolvedValue(imageResult(null));
    persist.mockResolvedValue("file:///documents/images/avatar.jpg");

    await pickAvatarAsync();

    expect(persist).toHaveBeenCalledWith(
      "file:///cache/avatar.jpg",
      "avatar.jpg",
    );
  });
});
