import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Text, View } from "react-native";
import { Path, Rect, Svg } from "react-native-svg";

import VideoControls from "@/features/home/components/widgets/VideoControls";
import type { VideoWidgetData } from "@/features/home/helpers/widgets";
import useTheme from "@/shared/hooks/useTheme";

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
  const { colors } = useTheme();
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const compact = contentWidth < COMPACT_WIDTH;

  useEffect(() => {
    if (editing) {
      player.pause();
    }
  }, [editing, player]);

  useEffect(() => {
    if (Platform.OS !== "web") {
      return;
    }

    const handleFullscreenChange = () => {
      const current = document.fullscreenElement as unknown as View | null;

      setIsFullscreen(current === containerRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (Platform.OS === "web") {
      const node = containerRef.current as unknown as FullscreenTarget | null;

      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
        return;
      }

      if (node?.requestFullscreen) {
        void node.requestFullscreen().catch(() => {});
      }

      return;
    }

    const view = videoRef.current;

    if (!view) {
      return;
    }

    if (isFullscreen) {
      void view.exitFullscreen().catch(() => {});
    } else {
      void view.enterFullscreen().catch(() => {});
    }
  }, [isFullscreen]);

  const handleFullscreenEnter = useCallback(() => setIsFullscreen(true), []);
  const handleFullscreenExit = useCallback(() => setIsFullscreen(false), []);

  if (widget.uri === "") {
    return (
      <View className="flex-1 items-center justify-center gap-2 bg-muted">
        <Svg fill="none" height={28} viewBox="0 0 24 24" width={28}>
          <Rect
            height={14}
            rx={3}
            stroke={colors.surfaceForeground}
            strokeWidth={1.8}
            width={18}
            x={3}
            y={5}
          />
          <Path
            d="m10 9 5 3-5 3V9Z"
            fill={colors.surfaceForeground}
            stroke={colors.surfaceForeground}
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
          contentFit="cover"
          fullscreenOptions={{ enable: true }}
          nativeControls={false}
          onFullscreenEnter={handleFullscreenEnter}
          onFullscreenExit={handleFullscreenExit}
          player={player}
          playsInline
          style={styles.video}
        />
      </View>

      {!editing && status !== "error" ? (
        <VideoControls
          compact={compact}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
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
