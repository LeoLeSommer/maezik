import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

import { persistImage } from "@/features/home/helpers/persistImage";

export type PickedAvatar = {
  uri: string;
};

export async function pickAvatarAsync(): Promise<PickedAvatar | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.7,
    base64: Platform.OS === "web",
  });

  if (result.canceled) {
    return null;
  }

  const [asset] = result.assets;

  if (!asset) {
    return null;
  }

  if (Platform.OS === "web") {
    if (asset.uri.startsWith("data:")) {
      return { uri: asset.uri };
    }

    if (asset.base64) {
      const mimeType = asset.mimeType ?? "image/jpeg";

      return { uri: `data:${mimeType};base64,${asset.base64}` };
    }

    return { uri: asset.uri };
  }

  const uri = await persistImage(asset.uri, asset.fileName ?? "avatar.jpg");

  return { uri };
}
