import { Path, Rect, Svg } from "react-native-svg";

import type { AddWidgetType } from "@/features/home/helpers/addWidget";
import useTheme from "@/shared/hooks/useTheme";

export type WidgetTypeIconProps = {
  type: AddWidgetType;
  color?: string;
  size?: number;
};

export default function WidgetTypeIcon({
  type,
  color,
  size = 20,
}: WidgetTypeIconProps) {
  const { colors } = useTheme();
  const strokeColor = color ?? colors.surfaceForeground;

  if (type === "link") {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Path
          d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
        <Path
          d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    );
  }

  if (type === "video") {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Rect
          height={12}
          rx={2}
          stroke={strokeColor}
          strokeLinejoin="round"
          strokeWidth={1.8}
          width={14}
          x={2}
          y={6}
        />
        <Path
          d="m22 8-6 4 6 4V8Z"
          stroke={strokeColor}
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    );
  }

  if (type === "youtube") {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Rect
          height={14}
          rx={4}
          stroke={strokeColor}
          strokeLinejoin="round"
          strokeWidth={1.8}
          width={20}
          x={2}
          y={5}
        />
        <Path d="m10 9 5 3-5 3V9Z" fill={strokeColor} />
      </Svg>
    );
  }

  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M4 7V4h16v3M9 20h6M12 4v16"
        stroke={strokeColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
      />
    </Svg>
  );
}
