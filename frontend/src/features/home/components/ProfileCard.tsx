import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Circle, Path, Rect, Svg } from "react-native-svg";

import type { ProfileData } from "@/features/home/helpers/profile";
import useTheme from "@/shared/hooks/useTheme";

const DESCRIPTION_MIN_HEIGHT = 20;
const DESCRIPTION_MAX_HEIGHT = 80;
const AVATAR_CONTENT_SIZE = 104;

export type ProfileCardProps = {
  profile: ProfileData;
  editing: boolean;
  onChange: (profile: ProfileData) => void;
  onPickAvatar: () => void;
};

export default function ProfileCard({
  profile,
  editing,
  onChange,
  onPickAvatar,
}: ProfileCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [failedAvatarUri, setFailedAvatarUri] = useState<string | null>(null);
  const [descriptionHeight, setDescriptionHeight] = useState(
    DESCRIPTION_MIN_HEIGHT,
  );
  const avatarImage = profile.avatar;
  const avatarUri = avatarImage?.uri ?? "";
  const showAvatar = avatarImage !== undefined && failedAvatarUri !== avatarUri;
  const avatarAspectRatio =
    avatarImage?.aspectRatio !== undefined && avatarImage.aspectRatio > 0
      ? avatarImage.aspectRatio
      : 1;
  const avatarWidth =
    avatarAspectRatio >= 1
      ? AVATAR_CONTENT_SIZE * avatarAspectRatio
      : AVATAR_CONTENT_SIZE;
  const avatarHeight =
    avatarAspectRatio >= 1
      ? AVATAR_CONTENT_SIZE
      : AVATAR_CONTENT_SIZE / avatarAspectRatio;
  const initials = getInitials(profile.name);
  const isEmptyName = profile.name === "";
  const isEmptyDescription = profile.description === "";

  const avatar = (
    <View
      accessible
      accessibilityLabel={t("home.profileAvatarLabel")}
      className="h-28 w-28 overflow-hidden rounded-full border-4 border-card bg-primary"
      style={[styles.avatar, { shadowColor: colors.shadow }]}
    >
      {showAvatar ? (
        <Image
          onError={() => setFailedAvatarUri(avatarUri)}
          resizeMode="cover"
          source={{ uri: avatarUri }}
          style={{
            position: "absolute",
            left: (AVATAR_CONTENT_SIZE - avatarWidth) / 2,
            top: (AVATAR_CONTENT_SIZE - avatarHeight) / 2,
            width: avatarWidth,
            height: avatarHeight,
            transform: [
              { scale: avatarImage.scale },
              {
                translateX: avatarImage.offsetX * AVATAR_CONTENT_SIZE,
              },
              {
                translateY: avatarImage.offsetY * AVATAR_CONTENT_SIZE,
              },
            ],
          }}
        />
      ) : initials !== "" ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-3xl font-bold text-primary-foreground">
            {initials}
          </Text>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Svg fill="none" height={44} viewBox="0 0 24 24" width={44}>
            <Circle
              cx={12}
              cy={8}
              r={3.5}
              stroke={colors.primaryForeground}
              strokeWidth={1.8}
            />
            <Path
              d="M5 21v-1.5A4.5 4.5 0 0 1 9.5 15h5a4.5 4.5 0 0 1 4.5 4.5V21"
              stroke={colors.primaryForeground}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
            />
          </Svg>
        </View>
      )}
    </View>
  );

  const name = editing ? (
    <TextInput
      accessibilityLabel={t("home.profileNameLabel")}
      className="w-full p-0 text-center text-xl font-bold text-foreground outline-none"
      cursorColor={colors.primary}
      onChangeText={(nextName) => onChange({ ...profile, name: nextName })}
      placeholder={t("home.profileNamePlaceholder")}
      placeholderTextColor={colors.mutedForeground}
      returnKeyType="done"
      selectionColor={colors.primary}
      style={styles.input}
      underlineColorAndroid="transparent"
      value={profile.name}
    />
  ) : (
    <Text
      className={`w-full text-center text-xl font-bold ${
        isEmptyName ? "text-muted-foreground" : "text-foreground"
      }`}
      numberOfLines={1}
    >
      {isEmptyName ? t("home.profileNamePlaceholder") : profile.name}
    </Text>
  );

  const description = editing ? (
    <TextInput
      accessibilityLabel={t("home.profileDescriptionLabel")}
      className="w-full p-0 text-center text-sm leading-5 text-muted-foreground outline-none"
      cursorColor={colors.primary}
      multiline
      onChangeText={(nextDescription) =>
        onChange({ ...profile, description: nextDescription })
      }
      onContentSizeChange={(event) => {
        const nextHeight = Math.min(
          Math.max(
            event.nativeEvent.contentSize.height,
            DESCRIPTION_MIN_HEIGHT,
          ),
          DESCRIPTION_MAX_HEIGHT,
        );

        setDescriptionHeight((current) =>
          current === nextHeight ? current : nextHeight,
        );
      }}
      placeholder={t("home.profileDescriptionPlaceholder")}
      placeholderTextColor={colors.mutedForeground}
      selectionColor={colors.primary}
      style={[
        styles.input,
        styles.descriptionInput,
        { height: descriptionHeight },
      ]}
      underlineColorAndroid="transparent"
      value={profile.description}
    />
  ) : (
    <Text
      className="w-full text-center text-sm leading-5 text-muted-foreground"
      numberOfLines={4}
    >
      {isEmptyDescription
        ? t("home.profileDescriptionPlaceholder")
        : profile.description}
    </Text>
  );

  return (
    <View style={styles.container}>
      <View
        className="w-full"
        style={[styles.card, { shadowColor: colors.shadow }]}
      >
        <View className="flex-1 overflow-hidden rounded-3xl bg-surface">
          <View
            className="absolute -right-14 -top-16 h-48 w-48 rounded-full bg-white/60"
            pointerEvents="none"
          />
          <View
            className="absolute -bottom-20 -left-14 h-52 w-52 rounded-full bg-primary/10"
            pointerEvents="none"
          />

          <View className="flex-1 items-center justify-center gap-5 px-6">
            {avatar}

            <View className="w-full items-center gap-2">
              {name}
              <View className="h-1 w-8 rounded-full bg-primary/30" />
              {description}
            </View>
          </View>
        </View>
      </View>

      {editing ? (
        <View
          className="absolute left-0 right-0 items-center"
          pointerEvents="box-none"
          style={styles.toolbarRow}
        >
          <View className="mt-2 h-12 flex-row items-center rounded-2xl border border-border bg-card px-2 shadow-lg">
            <Pressable
              accessibilityLabel={t("home.profileAvatarAction")}
              accessibilityRole="button"
              hitSlop={2}
              onPress={onPickAvatar}
              className="h-9 w-9 items-center justify-center rounded-lg active:bg-muted"
            >
              <Svg fill="none" height={17} viewBox="0 0 24 24" width={17}>
                <Rect
                  height={18}
                  rx={2}
                  stroke={colors.foreground}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  width={18}
                  x={3}
                  y={3}
                />
                <Circle
                  cx={9}
                  cy={9}
                  r={2}
                  stroke={colors.foreground}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
                <Path
                  d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
                  stroke={colors.foreground}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </Svg>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  const first = words[0][0] ?? "";
  const last = words[words.length - 1][0] ?? "";

  return `${first}${last}`.toUpperCase();
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  card: {
    aspectRatio: 1,
    borderRadius: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  avatar: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  input: {
    padding: 0,
    margin: 0,
    backgroundColor: "transparent",
  },
  descriptionInput: {
    paddingTop: 0,
    paddingBottom: 0,
  },
  toolbarRow: {
    top: "100%",
    zIndex: 50,
    elevation: 8,
  },
});
