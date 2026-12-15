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
import type { PageDocument } from "./types";

export type SaveState = "saved" | "saving" | "error" | "conflict";

export type PageDocumentContextValue = {
  document: PageDocument;
  revision: number;
  saveState: SaveState;
  update: (updater: (document: PageDocument) => PageDocument) => void;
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
  const timerRef = useRef<number | null>(null);

  const flush = useCallback(
    async (keepalive = false) => {
      if (sendingRef.current || !dirtyRef.current) {
        return;
      }

      sendingRef.current = true;
      dirtyRef.current = false;
      setSaveState("saving");

      try {
        const result = await patchPage(
          slug,
          { revision: revisionRef.current, content: documentRef.current },
          keepalive,
        );

        if (result.status === "saved") {
          revisionRef.current = result.revision;
          setRevision(result.revision);
          setSaveState("saved");
        } else if (result.status === "unauthenticated") {
          dirtyRef.current = false;
          window.location.assign("/login");
        } else if (result.status === "conflict") {
          setSaveState("conflict");
        } else {
          dirtyRef.current = true;
          setSaveState("error");
        }
      } catch {
        dirtyRef.current = true;
        setSaveState("error");
      } finally {
        sendingRef.current = false;

        if (dirtyRef.current && timerRef.current === null) {
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            void flush();
          }, SAVE_DELAY_MS);
        }
      }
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
    () => ({ document: pageDocument, revision, saveState, update, retry }),
    [pageDocument, revision, saveState, update, retry],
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
