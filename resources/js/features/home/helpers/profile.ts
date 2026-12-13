export type ProfileAvatar = {
  uri: string;
  scale: number;
  offsetX: number;
  offsetY: number;
  aspectRatio?: number;
};

export type ProfileData = {
  name: string;
  description: string;
  avatar?: ProfileAvatar;
};

export const EMPTY_PROFILE: ProfileData = {
  name: "",
  description: "",
};

export function trimProfileText(profile: ProfileData): ProfileData {
  const name = profile.name.replace(/\s+$/, "");
  const description = profile.description.replace(/\s+$/, "");

  if (name === profile.name && description === profile.description) {
    return profile;
  }

  return { ...profile, name, description };
}
