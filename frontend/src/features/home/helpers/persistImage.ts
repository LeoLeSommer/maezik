import { Directory, File, Paths } from "expo-file-system";

const IMAGES_DIRECTORY = "images";
const UNSAFE_FILE_NAME = /[^A-Za-z0-9._-]+/g;
const LEADING_DASHES = /^-+/;

export async function persistImage(
  uri: string,
  fileName: string,
): Promise<string> {
  try {
    const directory = new Directory(Paths.document, IMAGES_DIRECTORY);

    directory.create({ idempotent: true, intermediates: true });

    const safeName =
      fileName.replace(UNSAFE_FILE_NAME, "-").replace(LEADING_DASHES, "") ||
      "avatar.jpg";
    const destination = new File(directory, `${Date.now()}-${safeName}`);

    await new File(uri).copy(destination);

    return destination.uri;
  } catch {
    return uri;
  }
}
