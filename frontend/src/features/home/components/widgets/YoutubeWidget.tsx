import { useTranslation } from "react-i18next";
import { Image, StyleSheet, Text, TextInput, View } from "react-native";

import { Palette } from "@/constants/theme";
import type { YoutubeWidgetData } from "@/features/home/helpers/widgets";
import {
  getYoutubeThumbnailUrl,
  getYoutubeVideoId,
} from "@/features/home/helpers/youtube";

import YoutubeEmbed from "./YoutubeEmbed";

export type YoutubeWidgetProps = {
  widget: YoutubeWidgetData;
  editing: boolean;
  onChangeYoutube: (youtube: YoutubeWidgetData) => void;
  onFocus?: () => void;
};

export default function YoutubeWidget({
  widget,
  editing,
  onChangeYoutube,
  onFocus,
}: YoutubeWidgetProps) {
  const { t } = useTranslation();
  const videoId = getYoutubeVideoId(widget.url);

  if (editing) {
    return (
      <View className="flex-1 gap-2 p-4">
        <TextInput
          accessibilityLabel={t("home.youtubeWidgetUrlLabel")}
          autoCapitalize="none"
          autoCorrect={false}
          className="rounded-lg bg-muted px-2 py-1.5 text-xs text-foreground outline-none"
          keyboardType="url"
          onChangeText={(url) => onChangeYoutube({ type: "youtube", url })}
          onFocus={onFocus}
          placeholder={t("home.youtubeWidgetUrlPlaceholder")}
          placeholderTextColor={Palette.mutedForeground}
          returnKeyType="done"
          value={widget.url}
        />

        {videoId === "" ? (
          <View className="flex-1 items-center justify-center rounded-xl bg-muted px-3">
            <Text className="text-center text-xs text-muted-foreground">
              {widget.url === ""
                ? t("home.youtubeWidgetEmptyHint")
                : t("home.youtubeWidgetInvalid")}
            </Text>
          </View>
        ) : (
          <View className="flex-1 overflow-hidden rounded-xl bg-black">
            <Image
              accessibilityLabel={t("home.youtubeWidgetPreviewLabel")}
              resizeMode="cover"
              source={{ uri: getYoutubeThumbnailUrl(videoId) }}
              style={styles.thumbnail}
            />
          </View>
        )}
      </View>
    );
  }

  if (videoId === "") {
    return (
      <View className="flex-1 items-center justify-center gap-1 bg-muted px-2">
        <Text className="text-sm font-semibold text-muted-foreground">
          {t("home.youtubeWidgetEmpty")}
        </Text>
        <Text className="text-center text-xs text-muted-foreground">
          {t("home.youtubeWidgetEmptyHint")}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <YoutubeEmbed key={videoId} videoId={videoId} />
    </View>
  );
}

const styles = StyleSheet.create({
  thumbnail: {
    flex: 1,
  },
});
