import { Type } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import { textModel } from "@/features/home/widgets/text/model";
import TextWidget from "@/features/home/widgets/text/TextWidget";
import type { TextWidgetData } from "@/features/home/widgets/text/types";

export const textDefinition = {
  ...textModel,
  Icon: Type,
  Body: TextWidget,
} satisfies WidgetDefinition<TextWidgetData>;
