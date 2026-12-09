"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  parseBandcampEmbedInput,
  resolveBandcampItem,
} from "@/features/home/widgets/bandcamp/bandcamp";
import type { BandcampWidgetData } from "@/features/home/widgets/bandcamp/types";
import type { WidgetUrlEditorProps } from "@/features/home/widgets/definition";
import UrlEditorField from "@/features/home/widgets/UrlEditorField";

export default function BandcampUrlEditor({
  widget,
  onChange,
  onClose,
}: WidgetUrlEditorProps<BandcampWidgetData>) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(widget.url);
  const [isResolving, setIsResolving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleChange = (value: string) => {
    setDraft(value);
    setHasError(false);
  };

  const handleValidate = async () => {
    if (isResolving) {
      return;
    }

    setHasError(false);

    const input = draft.trim();

    if (input === "") {
      setHasError(true);
      return;
    }

    const embed = parseBandcampEmbedInput(input);

    if (embed) {
      onChange(embed);
      onClose();
      return;
    }

    setIsResolving(true);
    const resolved = await resolveBandcampItem(input);
    setIsResolving(false);

    if (!resolved) {
      if (widget.itemId === "") {
        onChange({ ...widget, url: input, itemId: "" });
      }

      setHasError(true);
      return;
    }

    onChange(resolved);
    onClose();
  };

  return (
    <UrlEditorField
      busy={isResolving}
      inputType="text"
      invalid={hasError}
      label={t("home.widgets.bandcamp.urlLabel")}
      onChange={handleChange}
      onValidate={() => void handleValidate()}
      placeholder={t("home.widgets.bandcamp.urlPlaceholder")}
      validateLabel={t("home.widgets.common.validate")}
      value={draft}
    />
  );
}
