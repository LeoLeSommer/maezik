"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { patchPage } from "./pageApi";
import { saveAttemptPolicy, type SaveState } from "./savePolicy";
import type { PageDocument } from "./types";

export type { SaveState } from "./savePolicy";

export type PageDocumentContextValue = {
  slug: string;
  document: PageDocument;
  revision: number;
  saveState: SaveState;
  update: (updater: (document: PageDocument) => PageDocument) => void;
  completeOnboarding: (name: string) => Promise<boolean>;
  retry: () => void;
};

const PageDocumentContext = createContext<PageDocumentContextValue | null>(
  null,
);

const SAVE_DELAY_MS = 600;

export type PageDocumentProviderProps = {
  slug: string;
  initialContent: PageDocument;
  initialRevision: number;
  children: React.ReactNode;
};

export default function PageDocumentProvider({
  slug,
  initialContent,
  initialRevision,
  children,
}: PageDocumentProviderProps) {
  const [pageDocument, setPageDocument] = useState(initialContent);
  const [revision, setRevision] = useState(initialRevision);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const documentRef = useRef(initialContent);
  const revisionRef = useRef(initialRevision);
  const dirtyRef = useRef(false);
  const sendingRef = useRef(false);
  const onboardingPendingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const flush = useCallback(
    async (keepalive = false, onboardingComplete = false): Promise<boolean> => {
      if (sendingRef.current || !dirtyRef.current) {
        return false;
      }

      sendingRef.current = true;
      dirtyRef.current = false;
      setSaveState("saving");
      const complete = onboardingComplete || onboardingPendingRef.current;
      let autoRetry = true;

      try {
        const result = await patchPage(
          slug,
          {
            revision: revisionRef.current,
            content: documentRef.current,
            ...(complete ? { onboardingComplete: true } : {}),
          },
          keepalive,
        );
        const policy = saveAttemptPolicy(result);

        autoRetry = policy.autoRetry;
        dirtyRef.current = policy.dirty;

        if (result.status === "saved") {
          onboardingPendingRef.current = false;
          revisionRef.current = result.revision;
          setRevision(result.revision);
        }

        if (policy.saveState !== null) {
          setSaveState(policy.saveState);
        }

        if (policy.redirectTo !== null) {
          window.location.assign(policy.redirectTo);
        }

        if (result.status === "saved") {
          return true;
        }
      } catch {
        const policy = saveAttemptPolicy({ status: "error" });

        autoRetry = policy.autoRetry;
        dirtyRef.current = policy.dirty;

        if (policy.saveState !== null) {
          setSaveState(policy.saveState);
        }
      } finally {
        sendingRef.current = false;

        if (autoRetry && dirtyRef.current && timerRef.current === null) {
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            void flush();
          }, SAVE_DELAY_MS);
        }
      }

      return false;
    },
    [slug],
  );

  const update = useCallback(
    (updater: (current: PageDocument) => PageDocument) => {
      const next = updater(documentRef.current);

      if (next === documentRef.current) {
        return;
      }

      documentRef.current = next;
      dirtyRef.current = true;
      setPageDocument(next);
      setSaveState("saving");

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        void flush();
      }, SAVE_DELAY_MS);
    },
    [flush],
  );

  const completeOnboarding = useCallback(
    async (name: string): Promise<boolean> => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const next = {
        ...documentRef.current,
        profile: { ...documentRef.current.profile, name },
      };

      documentRef.current = next;
      dirtyRef.current = true;
      onboardingPendingRef.current = true;
      setPageDocument(next);
      setSaveState("saving");

      return flush(false, true);
    },
    [flush],
  );

  const retry = useCallback(() => {
    dirtyRef.current = true;
    void flush();
  }, [flush]);

  useEffect(() => {
    const flushBeforeLeaving = () => {
      if (dirtyRef.current) {
        void flush(true);
      }
    };

    const flushWhenHidden = () => {
      if (document.visibilityState === "hidden") {
        flushBeforeLeaving();
      }
    };

    window.addEventListener("pagehide", flushBeforeLeaving);
    document.addEventListener("visibilitychange", flushWhenHidden);

    return () => {
      window.removeEventListener("pagehide", flushBeforeLeaving);
      document.removeEventListener("visibilitychange", flushWhenHidden);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [flush]);

  const value = useMemo(
    () => ({
      slug,
      document: pageDocument,
      revision,
      saveState,
      update,
      completeOnboarding,
      retry,
    }),
    [
      slug,
      pageDocument,
      revision,
      saveState,
      update,
      completeOnboarding,
      retry,
    ],
  );

  return (
    <PageDocumentContext.Provider value={value}>
      {children}
    </PageDocumentContext.Provider>
  );
}

export function usePageDocument(): PageDocumentContextValue {
  const context = useContext(PageDocumentContext);

  if (!context) {
    throw new Error(
      "usePageDocument must be used within a PageDocumentProvider",
    );
  }

  return context;
}
