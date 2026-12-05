/* eslint-disable react-hooks/immutability -- expo-video players are imperative native objects. */
import { useEventListener } from "expo";
import type { VideoPlayer } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Path, Rect, Svg } from "react-native-svg";

import { formatVideoTime } from "@/features/home/helpers/videoTime";

const CONTROLS_HIDE_DELAY_MS = 2500;
const SEEK_STEP_SECONDS = 10;
const END_TOLERANCE_SECONDS = 0.25;

export type VideoControlsProps = {
  player: VideoPlayer;
  compact: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
};

function clampRatio(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export default function VideoControls({
  player,
  compact,
  isFullscreen,
  onToggleFullscreen,
}: VideoControlsProps) {
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(player.playing);
  const [isMuted, setIsMuted] = useState(player.muted);
  const [duration, setDuration] = useState(player.duration);
  const [currentTime, setCurrentTime] = useState(player.currentTime);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [hideRequested, setHideRequested] = useState(false);
  const scrubTimeRef = useRef<number | null>(null);
  const trackWidth = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controlsVisible = !isPlaying || !hideRequested;

  const clearHideTimer = useCallback(() => {
    if (hideTimer.current !== null) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    hideTimer.current = setTimeout(() => {
      hideTimer.current = null;
      setHideRequested(true);
    }, CONTROLS_HIDE_DELAY_MS);
  }, [clearHideTimer]);

  const handlePlayingChange = useCallback(
    ({ isPlaying: next }: { isPlaying: boolean }) => {
      setIsPlaying(next);
      setHideRequested(false);

      if (next) {
        scheduleHide();
      } else {
        clearHideTimer();
      }
    },
    [clearHideTimer, scheduleHide],
  );

  const handleMutedChange = useCallback(({ muted }: { muted: boolean }) => {
    setIsMuted(muted);
  }, []);

  const handleTimeUpdate = useCallback(
    ({ currentTime: next }: { currentTime: number }) => {
      setCurrentTime(next);
    },
    [],
  );

  const handleSourceLoad = useCallback(
    ({ duration: next }: { duration: number }) => {
      setDuration(next);
    },
    [],
  );

  useEventListener(player, "playingChange", handlePlayingChange);
  useEventListener(player, "mutedChange", handleMutedChange);
  useEventListener(player, "timeUpdate", handleTimeUpdate);
  useEventListener(player, "sourceLoad", handleSourceLoad);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  const showControls = useCallback(() => {
    setHideRequested(false);

    if (player.playing) {
      scheduleHide();
    }
  }, [player, scheduleHide]);

  const togglePlay = useCallback(() => {
    if (player.playing) {
      player.pause();
    } else {
      if (
        duration > 0 &&
        player.currentTime >= duration - END_TOLERANCE_SECONDS
      ) {
        player.currentTime = 0;
      }

      player.play();
    }

    showControls();
  }, [duration, player, showControls]);

  const toggleMute = useCallback(() => {
    player.muted = !player.muted;
    showControls();
  }, [player, showControls]);

  const toggleControls = useCallback(() => {
    if (controlsVisible && player.playing) {
      clearHideTimer();
      setHideRequested(true);
      return;
    }

    showControls();
  }, [clearHideTimer, controlsVisible, player, showControls]);

  const handleTrackLayout = useCallback((event: LayoutChangeEvent) => {
    trackWidth.current = event.nativeEvent.layout.width;
  }, []);

  const handleScrubAt = useCallback(
    (locationX: number) => {
      const width = trackWidth.current;

      if (width <= 0 || duration <= 0) {
        return;
      }

      const next = clampRatio(locationX / width) * duration;

      scrubTimeRef.current = next;
      setScrubTime(next);
    },
    [duration],
  );

  const startScrub = useCallback(
    (locationX: number) => {
      clearHideTimer();
      setHideRequested(false);
      handleScrubAt(locationX);
    },
    [clearHideTimer, handleScrubAt],
  );

  const commitScrub = useCallback(() => {
    const next = scrubTimeRef.current;

    scrubTimeRef.current = null;
    setScrubTime(null);

    if (next !== null) {
      player.currentTime = next;
      setCurrentTime(next);
    }

    if (player.playing) {
      scheduleHide();
    }
  }, [player, scheduleHide]);

  const seekBy = useCallback(
    (delta: number) => {
      if (duration <= 0) {
        return;
      }

      const next = Math.min(
        duration,
        Math.max(0, (scrubTime ?? currentTime) + delta),
      );

      player.currentTime = next;
      setCurrentTime(next);
      showControls();
    },
    [currentTime, duration, player, scrubTime, showControls],
  );

  const displayTime = scrubTime ?? currentTime;
  const progress = duration > 0 ? clampRatio(displayTime / duration) : 0;

  return (
    <View className="absolute inset-0">
      <Pressable
        accessibilityLabel={t(
          controlsVisible
            ? "home.videoWidgetHideControls"
            : "home.videoWidgetShowControls",
        )}
        accessibilityRole="button"
        className="absolute inset-0"
        onPress={toggleControls}
      />

      {!isPlaying ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          className="absolute inset-0 items-center justify-center"
        >
          <Pressable
            accessibilityLabel={t("home.videoWidgetPlay")}
            accessibilityRole="button"
            className="absolute inset-0 items-center justify-center"
            onPress={togglePlay}
          >
            <View className="h-12 w-12 items-center justify-center rounded-full bg-black/60 active:scale-95">
              <Svg height={22} viewBox="0 0 24 24" width={22}>
                <Path d="M8 5v14l11-7z" fill="#FFFFFF" />
              </Svg>
            </View>
          </Pressable>
        </Animated.View>
      ) : null}

      {controlsVisible ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          className="absolute bottom-0 left-0 right-0 gap-0.5 bg-black/60 px-2 pb-1.5 pt-1"
        >
          <View
            accessibilityActions={[
              { name: "increment", label: t("home.videoWidgetSeekForward") },
              { name: "decrement", label: t("home.videoWidgetSeekBackward") },
            ]}
            accessibilityLabel={t("home.videoWidgetSeek")}
            accessibilityRole="adjustable"
            accessibilityValue={{
              max: Math.round(duration),
              min: 0,
              now: Math.round(displayTime),
            }}
            className="h-5 justify-center"
            onAccessibilityAction={(event) => {
              seekBy(
                event.nativeEvent.actionName === "increment"
                  ? SEEK_STEP_SECONDS
                  : -SEEK_STEP_SECONDS,
              );
            }}
            onLayout={handleTrackLayout}
            onMoveShouldSetResponder={() => true}
            onResponderGrant={(event) =>
              startScrub(event.nativeEvent.locationX)
            }
            onResponderMove={(event) =>
              handleScrubAt(event.nativeEvent.locationX)
            }
            onResponderRelease={commitScrub}
            onResponderTerminate={commitScrub}
            onStartShouldSetResponder={() => true}
          >
            <View className="h-1 flex-row overflow-hidden rounded-full bg-white/30">
              <View
                className="h-full rounded-full bg-white"
                style={{ flex: progress }}
              />
              <View style={{ flex: 1 - progress }} />
            </View>
          </View>

          <View className="flex-row items-center gap-1">
            <Pressable
              accessibilityLabel={t(
                isPlaying ? "home.videoWidgetPause" : "home.videoWidgetPlay",
              )}
              accessibilityRole="button"
              className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
              onPress={togglePlay}
            >
              {isPlaying ? (
                <Svg height={16} viewBox="0 0 24 24" width={16}>
                  <Rect
                    fill="#FFFFFF"
                    height={14}
                    rx={1}
                    width={4}
                    x={6}
                    y={5}
                  />
                  <Rect
                    fill="#FFFFFF"
                    height={14}
                    rx={1}
                    width={4}
                    x={14}
                    y={5}
                  />
                </Svg>
              ) : (
                <Svg height={16} viewBox="0 0 24 24" width={16}>
                  <Path d="M8 5v14l11-7z" fill="#FFFFFF" />
                </Svg>
              )}
            </Pressable>

            {!compact ? (
              <Text className="text-[10px] font-medium text-white">
                {formatVideoTime(displayTime)} / {formatVideoTime(duration)}
              </Text>
            ) : null}

            <View className="flex-1" />

            <Pressable
              accessibilityLabel={t(
                isMuted ? "home.videoWidgetUnmute" : "home.videoWidgetMute",
              )}
              accessibilityRole="button"
              className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
              onPress={toggleMute}
            >
              <Svg fill="none" height={16} viewBox="0 0 24 24" width={16}>
                <Path
                  d="M11 5 6 9H2v6h4l5 4V5z"
                  fill="#FFFFFF"
                  stroke="#FFFFFF"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                />
                {isMuted ? (
                  <Path
                    d="m16 9 5 5M21 9l-5 5"
                    stroke="#FFFFFF"
                    strokeLinecap="round"
                    strokeWidth={2}
                  />
                ) : (
                  <>
                    <Path
                      d="M15.54 8.46a5 5 0 0 1 0 7.07"
                      stroke="#FFFFFF"
                      strokeLinecap="round"
                      strokeWidth={2}
                    />
                    <Path
                      d="M19.07 4.93a10 10 0 0 1 0 14.14"
                      stroke="#FFFFFF"
                      strokeLinecap="round"
                      strokeWidth={2}
                    />
                  </>
                )}
              </Svg>
            </Pressable>

            <Pressable
              accessibilityLabel={t(
                isFullscreen
                  ? "home.videoWidgetExitFullscreen"
                  : "home.videoWidgetFullscreen",
              )}
              accessibilityRole="button"
              className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
              onPress={onToggleFullscreen}
            >
              <Svg fill="none" height={16} viewBox="0 0 24 24" width={16}>
                <Path
                  d={
                    isFullscreen
                      ? "M8 3v3a2 2 0 0 1-2 2H3M16 3v3a2 2 0 0 0 2 2h3M8 21v-3a2 2 0 0 0-2-2H3M16 21v-3a2 2 0 0 1 2-2h3"
                      : "M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"
                  }
                  stroke="#FFFFFF"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </Svg>
            </Pressable>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}
