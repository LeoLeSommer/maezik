"use client";

import type { WidgetOverlayProps } from "@/features/home/widgets/definition";
import { getLinkLabel } from "@/features/home/widgets/link/link";
import LinkImageEditor from "@/features/home/widgets/link/LinkImageEditor";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";

export default function LinkImageOverlay({
  widget,
  onChange,
  onClose,
}: WidgetOverlayProps<LinkWidgetData>) {
  return (
    <LinkImageEditor
      image={widget.image}
      label={getLinkLabel(widget)}
      onApply={(image) => onChange({ ...widget, image })}
      onCancel={onClose}
      url={widget.url}
    />
  );
}
