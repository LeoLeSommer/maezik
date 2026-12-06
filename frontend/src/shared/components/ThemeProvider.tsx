/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { VariableContextProvider } from "nativewind";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import {
  loadThemePreference,
  saveThemePreference,
} from "@/shared/helpers/themeStorage";
import {
  DEFAULT_THEME_PREFERENCE,
  getTheme,
  resolveThemeColors,
  toCssVariables,
  type ThemeColors,
  type ThemeId,
  type ThemeMode,
  type ThemePreference,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type ThemeContextValue = {
  themeId: ThemeId;
  tintId: TintId;
  mode: ThemeMode;
  colors: ThemeColors;
  setTheme: (themeId: ThemeId) => void;
  setTint: (tintId: TintId) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const DIP_OPACITY = 0.55;
const DIP_IN_DURATION = 140;
const DIP_OUT_DURATION = 220;
const WEB_TRANSITION_DURATION = 360;
const TRANSITION_STYLE_ID = "moazik-theme-transition";

const WEB_TRANSITION_CSS = `
html.theme-transition #theme-root * {
  transition-property: background-color, border-color, color, fill, stroke;
  transition-duration: 300ms;
  transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  html.theme-transition #theme-root * {
    transition-duration: 0ms;
  }
}
`;

export type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreference] = useState<ThemePreference>(
    () => loadThemePreference() ?? DEFAULT_THEME_PREFERENCE,
  );
  const [overlayBackground, setOverlayBackground] = useState(
    () => resolveThemeColors(preference.themeId, preference.tintId).background,
  );
  const overlayOpacity = useSharedValue(0);
  const pendingPreference = useRef<ThemePreference | null>(null);
  const reduceMotion = useRef(false);
  const webTransitionTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const { themeId, tintId } = preference;
  const mode = getTheme(themeId).mode;
  const colors = useMemo(
    () => resolveThemeColors(themeId, tintId),
    [themeId, tintId],
  );
  const cssVariables = useMemo(() => toCssVariables(colors), [colors]);

  useEffect(() => {
    saveThemePreference(preference);
  }, [preference]);

  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          reduceMotion.current = enabled;
        }
      })
      .catch(() => {
        // Keep animations enabled when the platform cannot answer.
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        reduceMotion.current = enabled;
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    if (document.getElementById(TRANSITION_STYLE_ID)) {
      return;
    }

    const style = document.createElement("style");
    style.id = TRANSITION_STYLE_ID;
    style.textContent = WEB_TRANSITION_CSS;
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    return () => {
      if (webTransitionTimeout.current) {
        clearTimeout(webTransitionTimeout.current);
      }
    };
  }, []);

  const startWebTransition = useCallback(() => {
    if (typeof document === "undefined") {
      return;
    }

    document.documentElement.classList.add("theme-transition");

    if (webTransitionTimeout.current) {
      clearTimeout(webTransitionTimeout.current);
    }

    webTransitionTimeout.current = setTimeout(() => {
      document.documentElement.classList.remove("theme-transition");
    }, WEB_TRANSITION_DURATION);
  }, []);

  const applyPendingPreference = useCallback(() => {
    if (!pendingPreference.current) {
      return;
    }

    setPreference(pendingPreference.current);
    pendingPreference.current = null;
  }, []);

  const cancelPendingPreference = useCallback(() => {
    if (!pendingPreference.current) {
      return;
    }

    pendingPreference.current = null;
    cancelAnimation(overlayOpacity);
    overlayOpacity.value = withTiming(0, {
      duration: DIP_OUT_DURATION,
      easing: Easing.out(Easing.quad),
    });
  }, [overlayOpacity]);

  const commitPreference = useCallback(
    (next: ThemePreference) => {
      if (
        next.themeId === preference.themeId &&
        next.tintId === preference.tintId
      ) {
        return;
      }

      if (Platform.OS === "web") {
        startWebTransition();
        setPreference(next);
        return;
      }

      if (reduceMotion.current) {
        setPreference(next);
        return;
      }

      pendingPreference.current = next;
      setOverlayBackground(
        resolveThemeColors(next.themeId, next.tintId).background,
      );
      cancelAnimation(overlayOpacity);
      overlayOpacity.value = withSequence(
        withTiming(
          DIP_OPACITY,
          { duration: DIP_IN_DURATION, easing: Easing.out(Easing.quad) },
          (finished) => {
            "worklet";

            if (finished) {
              runOnJS(applyPendingPreference)();
            }
          },
        ),
        withTiming(0, {
          duration: DIP_OUT_DURATION,
          easing: Easing.inOut(Easing.quad),
        }),
      );
    },
    [
      applyPendingPreference,
      overlayOpacity,
      preference.themeId,
      preference.tintId,
      startWebTransition,
    ],
  );

  const setTheme = useCallback(
    (nextThemeId: ThemeId) => {
      if (nextThemeId === preference.themeId) {
        cancelPendingPreference();
        return;
      }

      commitPreference({
        themeId: nextThemeId,
        tintId: getTheme(nextThemeId).defaultTintId,
      });
    },
    [cancelPendingPreference, commitPreference, preference.themeId],
  );

  const setTint = useCallback(
    (nextTintId: TintId) => {
      if (nextTintId === preference.tintId) {
        cancelPendingPreference();
        return;
      }

      commitPreference({ themeId: preference.themeId, tintId: nextTintId });
    },
    [
      cancelPendingPreference,
      commitPreference,
      preference.themeId,
      preference.tintId,
    ],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ themeId, tintId, mode, colors, setTheme, setTint }),
    [colors, mode, setTheme, setTint, themeId, tintId],
  );

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  return (
    <ThemeContext.Provider value={value}>
      <VariableContextProvider value={cssVariables}>
        <View style={styles.root} id="theme-root">
          {children}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.overlay,
              { backgroundColor: overlayBackground },
              overlayStyle,
            ]}
          />
        </View>
      </VariableContextProvider>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1000,
  },
});
