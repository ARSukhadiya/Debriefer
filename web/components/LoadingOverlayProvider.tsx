"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type LoadingContextValue = {
  /** Run async work while showing the full-screen loading layer (supports nested calls). */
  withLoading: <T>(fn: () => Promise<T>) => Promise<T>;
  isLoading: boolean;
};

const LoadingContext = createContext<LoadingContextValue | null>(null);

export function useLoadingOverlay(): LoadingContextValue {
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error("useLoadingOverlay must be used within LoadingOverlayProvider");
  }
  return ctx;
}

function LoadingOverlayUI() {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[var(--bg)]/75 backdrop-blur-md"
      role="alert"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="mx-6 flex max-w-sm flex-col items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-10 py-9 text-center shadow-[0_0_0_1px_var(--glow)]">
        <div
          className="h-10 w-10 rounded-full border-2 border-[var(--border)] border-t-[var(--accent)] animate-spin"
          aria-hidden
        />
        <div>
          <p className="font-display text-lg text-[var(--ink)]">Working…</p>
          <p className="mt-1 text-sm text-[var(--muted)]">Just a moment.</p>
        </div>
      </div>
    </div>
  );
}

export function LoadingOverlayProvider({ children }: { children: ReactNode }) {
  const [depth, setDepth] = useState(0);

  const withLoading = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setDepth((d) => d + 1);
    try {
      return await fn();
    } finally {
      setDepth((d) => Math.max(0, d - 1));
    }
  }, []);

  const value = useMemo(
    () => ({
      withLoading,
      isLoading: depth > 0,
    }),
    [withLoading, depth]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {depth > 0 ? <LoadingOverlayUI /> : null}
    </LoadingContext.Provider>
  );
}
