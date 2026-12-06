"use client";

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
import useHydrated from "@/shared/hooks/useHydrated";

export default function useProfile() {
  const hydrated = useHydrated();
  const [profile, setProfile] = useState<ProfileData>(
    () => loadProfile() ?? loadLegacyProfile() ?? EMPTY_PROFILE,
  );

  useEffect(() => {
    if (hydrated) {
      saveProfile(profile);
    }
  }, [hydrated, profile]);

  const updateProfile = useCallback((nextProfile: ProfileData) => {
    setProfile(nextProfile);
  }, []);

  const trimTextEnds = useCallback(() => {
    setProfile((current) => trimProfileText(current));
  }, []);

  return { profile, updateProfile, trimTextEnds };
}
