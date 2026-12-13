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
  const [mobilePreview, setMobilePreview] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setMobilePreview(loadMobilePreview());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveMobilePreview(mobilePreview);
    }
  }, [loaded, mobilePreview]);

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
