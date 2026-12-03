import { StyleSheet, View } from "react-native";

import { Palette } from "@/constants/theme";

export default function PastelBackdrop() {
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={[
          styles.blob,
          styles.topLeft,
          { backgroundColor: Palette.surface },
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.bottomRight,
          { backgroundColor: Palette.secondary },
        ]}
      />
      <View
        style={[
          styles.small,
          styles.middle,
          { backgroundColor: Palette.muted },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.7,
  },
  small: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.6,
  },
  topLeft: {
    top: -80,
    left: -100,
  },
  bottomRight: {
    bottom: -110,
    right: -90,
  },
  middle: {
    top: "44%",
    right: -70,
  },
});
