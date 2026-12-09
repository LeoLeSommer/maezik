"use client";

import { useTranslation } from "react-i18next";

import type { WidgetUrlEditorProps } from "@/features/home/widgets/definition";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";
import UrlEditorField from "@/features/home/widgets/UrlEditorField";

export default function LinkUrlEditor({
  widget,
  onChange,
  onClose,
}: WidgetUrlEditorProps<LinkWidgetData>) {
  const { t } = useTranslation();

  return (
    <UrlEditorField
      label={t("home.widgets.link.urlLabel")}
      onChange={(url) => onChange({ ...widget, url })}
      onValidate={onClose}
      placeholder={t("home.widgets.link.urlPlaceholder")}
      validateLabel={t("home.widgets.common.validate")}
      value={widget.url}
    />
  );
}
