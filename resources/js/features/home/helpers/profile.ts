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

export function getProfileInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "";
  }

  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
  }

  const first = Array.from(words[0])[0] ?? "";
  const last = Array.from(words[words.length - 1])[0] ?? "";

  return `${first}${last}`.toUpperCase();
}

export function trimProfileText(profile: ProfileData): ProfileData {
  const name = profile.name.replace(/\s+$/, "");
  const description = profile.description.replace(/\s+$/, "");

  if (name === profile.name && description === profile.description) {
    return profile;
  }

  return { ...profile, name, description };
}
