"use client";

import { useContext } from "react";

import {
  DevicePreviewContext,
  type DevicePreviewContextValue,
} from "@/shared/components/DevicePreviewProvider";

export default function useDevicePreview(): DevicePreviewContextValue {
  const context = useContext(DevicePreviewContext);

  if (!context) {
    throw new Error(
      "useDevicePreview must be used within a DevicePreviewProvider",
    );
  }

  return context;
}
