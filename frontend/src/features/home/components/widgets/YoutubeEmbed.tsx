import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

import { getYoutubeEmbedUrl } from "@/features/home/helpers/youtube";

export type YoutubeEmbedProps = {
  videoId: string;
};

export default function YoutubeEmbed({ videoId }: YoutubeEmbedProps) {
  const { t } = useTranslation();

  return (
    <WebView
      accessibilityLabel={t("home.youtubeWidgetPlayerLabel")}
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      javaScriptEnabled
      mediaPlaybackRequiresUserAction
      originWhitelist={["*"]}
      source={{ uri: getYoutubeEmbedUrl(videoId) }}
      style={styles.webview}
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: "#000000",
  },
});
