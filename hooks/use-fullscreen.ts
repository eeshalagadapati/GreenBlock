"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

interface FullscreenDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function subscribeFullscreen(listener: () => void): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  document.addEventListener("fullscreenchange", listener);
  document.addEventListener("webkitfullscreenchange", listener);

  return () => {
    document.removeEventListener("fullscreenchange", listener);
    document.removeEventListener("webkitfullscreenchange", listener);
  };
}

function getFullscreenElementSnapshot(): Element | null {
  if (typeof document === "undefined") {
    return null;
  }

  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function getServerFullscreenElementSnapshot(): Element | null {
  return null;
}

function getFullscreenSupportedSnapshot(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  const doc = document as FullscreenDocument;
  const root = document.documentElement as FullscreenElement;
  const hasApi =
    typeof root.requestFullscreen === "function" ||
    typeof root.webkitRequestFullscreen === "function";

  if (!hasApi) {
    return false;
  }

  if (typeof doc.fullscreenEnabled === "boolean") {
    return doc.fullscreenEnabled;
  }

  if (typeof doc.webkitFullscreenEnabled === "boolean") {
    return doc.webkitFullscreenEnabled;
  }

  return true;
}

function getServerSupportedSnapshot(): boolean {
  return false;
}

function noopSubscribe(): () => void {
  return () => {};
}

export interface UseFullscreenResult<T extends HTMLElement> {
  targetRef: (node: T | null) => void;
  isSupported: boolean;
  isFullscreen: boolean;
  toggleFullscreen: () => Promise<void>;
}

export function useFullscreen<T extends HTMLElement>(): UseFullscreenResult<T> {
  const [targetNode, setTargetNode] = useState<T | null>(null);

  const isSupported = useSyncExternalStore(
    noopSubscribe,
    getFullscreenSupportedSnapshot,
    getServerSupportedSnapshot,
  );

  const activeElement = useSyncExternalStore(
    subscribeFullscreen,
    getFullscreenElementSnapshot,
    getServerFullscreenElementSnapshot,
  );

  const isFullscreen = activeElement !== null && activeElement === targetNode;

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === "undefined" || !targetNode) return;

    const doc = document as FullscreenDocument;
    const target = targetNode as FullscreenElement;
    const currentEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;

    try {
      if (currentEl === target) {
        if (typeof doc.exitFullscreen === "function") {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === "function") {
          await doc.webkitExitFullscreen();
        }
      } else if (typeof target.requestFullscreen === "function") {
        await target.requestFullscreen();
      } else if (typeof target.webkitRequestFullscreen === "function") {
        await target.webkitRequestFullscreen();
      }
    } catch {
      // Ignore browser-rejected fullscreen transitions (e.g. disallowed iframe/gesture).
    }
  }, [targetNode]);

  return {
    targetRef: setTargetNode,
    isSupported,
    isFullscreen,
    toggleFullscreen,
  };
}
