"use client";

import { useCallback } from "react";

import {
  trimProfileText,
  type ProfileData,
} from "@/features/home/helpers/profile";
import { usePageDocument } from "@/shared/page/PageDocumentProvider";

export default function useProfile() {
  const { document, update } = usePageDocument();

  const updateProfile = useCallback(
    (nextProfile: ProfileData) => {
      update((current) =>
        current.profile === nextProfile
          ? current
          : { ...current, profile: nextProfile },
      );
    },
    [update],
  );

  const trimTextEnds = useCallback(() => {
    update((current) => {
      const profile = trimProfileText(current.profile);

      return profile === current.profile ? current : { ...current, profile };
    });
  }, [update]);

  return {
    profile: document.profile,
    updateProfile,
    trimTextEnds,
  };
}
