"use client";

import { useTranslation } from "react-i18next";

import type { WidgetUrlEditorProps } from "@/features/home/widgets/definition";
import UrlEditorField from "@/features/home/widgets/UrlEditorField";
import type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";

export default function YoutubeUrlEditor({
  widget,
  onChange,
  onClose,
}: WidgetUrlEditorProps<YoutubeWidgetData>) {
  const { t } = useTranslation();

  return (
    <UrlEditorField
      label={t("home.widgets.youtube.urlLabel")}
      onChange={(url) => onChange({ ...widget, url })}
      onValidate={onClose}
      placeholder={t("home.widgets.youtube.urlPlaceholder")}
      validateLabel={t("home.widgets.common.validate")}
      value={widget.url}
    />
  );
}
