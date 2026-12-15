"use client";

import { useContext } from "react";

import {
  BaseModeContext,
  type BaseModeContextValue,
} from "@/shared/components/BaseModeProvider";

export default function useBaseMode(): BaseModeContextValue {
  const context = useContext(BaseModeContext);

  if (!context) {
    throw new Error("useBaseMode must be used within a BaseModeProvider");
  }

  return context;
}
