import { Path, Svg } from "react-native-svg";

import { Palette } from "@/constants/theme";
import type { AddWidgetType } from "@/features/home/helpers/addWidget";

export type WidgetTypeIconProps = {
  type: AddWidgetType;
  color?: string;
  size?: number;
};

export default function WidgetTypeIcon({
  type,
  color = Palette.surfaceForeground,
  size = 20,
}: WidgetTypeIconProps) {
  if (type === "link") {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Path
          d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
        <Path
          d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    );
  }

  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M4 7V4h16v3M9 20h6M12 4v16"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
      />
    </Svg>
  );
}
