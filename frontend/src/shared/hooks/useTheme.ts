import { useContext } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/components/ThemeProvider";

export default function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return value;
}
