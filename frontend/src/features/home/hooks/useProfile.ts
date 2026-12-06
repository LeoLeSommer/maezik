import { useCallback, useEffect, useState } from "react";

import {
  loadLegacyProfile,
  loadProfile,
  saveProfile,
} from "@/features/home/helpers/homeStorage";
import {
  EMPTY_PROFILE,
  trimProfileText,
  type ProfileData,
} from "@/features/home/helpers/profile";

export default function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(
    () => loadProfile() ?? loadLegacyProfile() ?? EMPTY_PROFILE,
  );

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const updateProfile = useCallback((nextProfile: ProfileData) => {
    setProfile(nextProfile);
  }, []);

  const trimTextEnds = useCallback(() => {
    setProfile((current) => trimProfileText(current));
  }, []);

  return { profile, updateProfile, trimTextEnds };
}
