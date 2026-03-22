"use client";

import { updateConnection } from "@/app/actions/connections";
import { ConnectionFields } from "@/components/ConnectionFields";
import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import type { ConnectionRow } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useState } from "react";

export function ConnectionUpdateForm({ connection }: { connection: ConnectionRow }) {
  const { withLoading, isLoading } = useLoadingOverlay();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await withLoading(() => updateConnection(connection.id, fd));
      if (res && "error" in res && res.error) {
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
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}
      <ConnectionFields defaults={connection} />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110 disabled:opacity-50"
        >
          {isLoading ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
