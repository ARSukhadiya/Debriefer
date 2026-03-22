"use client";

import { createConnection } from "@/app/actions/connections";
import { ConnectionFields } from "@/components/ConnectionFields";
import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useState } from "react";

export function ConnectionCreateForm() {
  const { withLoading, isLoading } = useLoadingOverlay();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await withLoading(() => createConnection(fd));
      if (res && typeof res === "object" && "error" in res && res.error) {
        setError(res.error);
      }
    } catch (err) {
      if (isRedirectError(err)) {
        throw err;
      }
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-8">
      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <ConnectionFields defaults={{ role_tags: [] }} />
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-[var(--accent)] px-8 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110 disabled:opacity-50"
      >
        {isLoading ? "Saving…" : "Save person"}
      </button>
    </form>
  );
}
