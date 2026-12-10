"use client";

import { useTranslation } from "react-i18next";

import ImageCropDialog from "@/features/home/components/ImageCropDialog";
import type { ProfileAvatar } from "@/features/home/helpers/profile";

export type ProfileAvatarEditorProps = {
  uri: string;
  onCancel: () => void;
  onApply: (avatar: ProfileAvatar) => void;
};

export default function ProfileAvatarEditor({
  uri,
  onCancel,
  onApply,
}: ProfileAvatarEditorProps) {
  const { t } = useTranslation();

  return (
    <ImageCropDialog
      description={t("home.imageCropHint")}
      frameAspectRatio={1}
      onApply={(crop) => onApply({ uri, ...crop })}
      onCancel={onCancel}
      shape="circle"
      title={t("home.profileAvatarLabel")}
      uri={uri}
    />
  );
}
