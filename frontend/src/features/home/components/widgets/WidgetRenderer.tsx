import type { HomeWidget } from "@/features/home/helpers/widgets";

import TextWidget from "./TextWidget";

export type WidgetRendererProps = {
  widget: HomeWidget;
  editing: boolean;
  onChangeText: (text: string) => void;
  onFittedFontSize?: (fontSize: number) => void;
  initialFontSize?: number;
  accessibilityLabel: string;
  placeholder: string;
};

export default function WidgetRenderer({
  widget,
  editing,
  onChangeText,
  onFittedFontSize,
  initialFontSize,
  accessibilityLabel,
  placeholder,
}: WidgetRendererProps) {
  switch (widget.type) {
    case "text":
      return (
        <TextWidget
          accessibilityLabel={accessibilityLabel}
          editing={editing}
          initialFontSize={initialFontSize}
          onChangeText={onChangeText}
          onFittedFontSize={onFittedFontSize}
          placeholder={placeholder}
          text={widget.text}
        />
      );
  }
}
