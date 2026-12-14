"use client";

import { useTranslation } from "react-i18next";

import type { DeezerWidgetData } from "@/features/home/widgets/deezer/types";
import type { WidgetUrlEditorProps } from "@/features/home/widgets/definition";
import UrlEditorField from "@/features/home/widgets/UrlEditorField";

export default function DeezerUrlEditor({
  widget,
  onChange,
  onClose,
}: WidgetUrlEditorProps<DeezerWidgetData>) {
  const { t } = useTranslation();

  return (
    <UrlEditorField
      label={t("home.widgets.deezer.urlLabel")}
      onChange={(url) => onChange({ ...widget, url })}
      onValidate={onClose}
      placeholder={t("home.widgets.deezer.urlPlaceholder")}
      validateLabel={t("home.widgets.common.validate")}
      value={widget.url}
    />
  );
}
