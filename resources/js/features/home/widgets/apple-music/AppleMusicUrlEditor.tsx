"use client";

import { useTranslation } from "react-i18next";

import type { AppleMusicWidgetData } from "@/features/home/widgets/apple-music/types";
import type { WidgetUrlEditorProps } from "@/features/home/widgets/definition";
import UrlEditorField from "@/features/home/widgets/UrlEditorField";

export default function AppleMusicUrlEditor({
  widget,
  onChange,
  onClose,
}: WidgetUrlEditorProps<AppleMusicWidgetData>) {
  const { t } = useTranslation();

  return (
    <UrlEditorField
      label={t("home.widgets.apple_music.urlLabel")}
      onChange={(url) => onChange({ ...widget, url })}
      onValidate={onClose}
      placeholder={t("home.widgets.apple_music.urlPlaceholder")}
      validateLabel={t("home.widgets.common.validate")}
      value={widget.url}
    />
  );
}
