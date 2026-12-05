import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Text, View } from "react-native";
import { Path, Rect, Svg } from "react-native-svg";

import { Palette } from "@/constants/theme";
import VideoControls from "@/features/home/components/widgets/VideoControls";
import type { VideoWidgetData } from "@/features/home/helpers/widgets";

const COMPACT_WIDTH = 260;

type FullscreenTarget = {
  requestFullscreen?: () => Promise<void>;
};

export type VideoWidgetProps = {
  widget: VideoWidgetData;
  editing: boolean;
  contentWidth?: number;
};

export default function VideoWidget({
  widget,
  editing,
  contentWidth = 0,
}: VideoWidgetProps) {
  const { t } = useTranslation();
  const player = useVideoPlayer(
    widget.uri === "" ? null : widget.uri,
    (instance) => {
      instance.timeUpdateEventInterval = 0.25;
    },
  );
  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });
  const containerRef = useRef<View>(null);
  const videoRef = useRef<VideoView>(null);
  const compact = contentWidth < COMPACT_WIDTH;

  useEffect(() => {
    if (editing) {
      player.pause();
    }
  }, [editing, player]);

  const handleEnterFullscreen = useCallback(() => {
    if (Platform.OS === "web") {
      const node = containerRef.current as unknown as FullscreenTarget | null;

      if (node?.requestFullscreen) {
        void node.requestFullscreen().catch(() => {});
        return;
      }
    }

    const view = videoRef.current;

    if (view) {
      void view.enterFullscreen().catch(() => {});
    }
  }, []);

  if (widget.uri === "") {
    return (
      <View className="flex-1 items-center justify-center gap-2 bg-muted">
        <Svg fill="none" height={28} viewBox="0 0 24 24" width={28}>
          <Rect
            height={14}
            rx={3}
            stroke={Palette.surfaceForeground}
            strokeWidth={1.8}
            width={18}
            x={3}
            y={5}
          />
          <Path
            d="m10 9 5 3-5 3V9Z"
            fill={Palette.surfaceForeground}
            stroke={Palette.surfaceForeground}
            strokeLinejoin="round"
            strokeWidth={1.4}
          />
        </Svg>

        <View className="items-center gap-0.5 px-2">
          <Text className="text-sm font-semibold text-foreground">
            {t("home.videoWidgetEmpty")}
          </Text>
          <Text className="text-center text-xs text-muted-foreground">
            {t("home.videoWidgetEmptyHint")}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View ref={containerRef} className="flex-1 bg-black">
      <View
        className="flex-1"
        pointerEvents={editing ? "none" : "auto"}
        style={styles.video}
      >
        <VideoView
          ref={videoRef}
          contentFit="contain"
          fullscreenOptions={{ enable: true }}
          nativeControls={false}
          player={player}
          playsInline
          style={styles.video}
        />
      </View>

      {!editing && status !== "error" ? (
        <VideoControls
          compact={compact}
          onEnterFullscreen={handleEnterFullscreen}
          player={player}
        />
      ) : null}

      {status === "error" ? (
        <View className="absolute inset-0 items-center justify-center bg-black/70 px-3">
          <Text className="text-center text-xs font-medium text-white">
            {t("home.videoWidgetError")}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = {
  video: {
    flex: 1,
  },
} as const;
