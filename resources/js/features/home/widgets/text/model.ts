import type { WidgetModel } from "@/features/home/widgets/definition";
import type { TextWidgetData } from "@/features/home/widgets/text/types";

const TEXT_CARD_SIZES = ["2x2", "2x4", "4x2", "4x4"] as const;

export const textModel: WidgetModel<TextWidgetData> = {
  type: "text",
  sizes: TEXT_CARD_SIZES,
  toolbarWidth: 244,
  add: {
    labelKey: "home.widgets.text.addLabel",
    hintKey: "home.widgets.text.addHint",
  },
  createData: () => ({ type: "text", text: "" }),
  equals: (first, second) => first.text === second.text,
  normalize: (widget) => {
    const text = widget.text.replace(/\s+$/, "");

    return text === widget.text ? widget : { ...widget, text };
  },
  validate: (value): value is TextWidgetData =>
    value.type === "text" && typeof value.text === "string",
  isFullBleed: () => false,
};
