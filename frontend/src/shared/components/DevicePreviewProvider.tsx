"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  loadMobilePreview,
  saveMobilePreview,
} from "@/shared/helpers/devicePreviewStorage";
import useHydrated from "@/shared/hooks/useHydrated";

export type DevicePreviewContextValue = {
  mobilePreview: boolean;
  setMobilePreview: (enabled: boolean) => void;
};

export const DevicePreviewContext =
  createContext<DevicePreviewContextValue | null>(null);

export type DevicePreviewProviderProps = {
  children: React.ReactNode;
};

export default function DevicePreviewProvider({
  children,
}: DevicePreviewProviderProps) {
  const hydrated = useHydrated();
  const [mobilePreview, setMobilePreview] = useState(loadMobilePreview);

  useEffect(() => {
    if (hydrated) {
      saveMobilePreview(mobilePreview);
    }
  }, [hydrated, mobilePreview]);

  const setMobilePreviewEnabled = useCallback((enabled: boolean) => {
    setMobilePreview(enabled);
  }, []);

  const value = useMemo(
    () => ({
      mobilePreview,
      setMobilePreview: setMobilePreviewEnabled,
    }),
    [mobilePreview, setMobilePreviewEnabled],
  );

  return (
    <DevicePreviewContext.Provider value={value}>
      {children}
    </DevicePreviewContext.Provider>
  );
}
