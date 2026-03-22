"use client";

import { deleteConnection } from "@/app/actions/connections";
import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

function confirmRemove(fullName: string) {
  return window.confirm(
    `Remove “${fullName}” from your Rolodex? Links to events will be removed. This cannot be undone.`
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

export function ConnectionDeleteButton({
  connectionId,
  fullName,
  layout,
  className,
}: {
  connectionId: string;
  fullName: string;
  layout: "detail" | "icon";
  /** For icon layout: position e.g. `absolute right-3 top-3 z-10` */
  className?: string;
}) {
  const router = useRouter();
  const [iconPending, startTransition] = useTransition();
  const [detailBusy, setDetailBusy] = useState(false);
  const { withLoading } = useLoadingOverlay();

  async function runDelete() {
    if (!confirmRemove(fullName)) return;

    const exec = async () => {
      const res = await deleteConnection(connectionId);
      if (res.error) {
        window.alert(res.error);
        return;
      }
      if (layout === "detail") {
        router.push("/connections");
      } else {
        router.refresh();
      }
    };

    if (layout === "detail") {
      setDetailBusy(true);
      try {
        await withLoading(exec);
      } finally {
        setDetailBusy(false);
      }
    } else {
      startTransition(() => {
        void exec();
      });
    }
  }

  if (layout === "icon") {
    return (
      <button
        type="button"
        onClick={() => void runDelete()}
        disabled={iconPending}
        title="Delete contact"
        aria-label={`Delete ${fullName}`}
        className={
          className ??
          "rounded-lg p-2 text-[var(--muted)] transition hover:bg-red-500/15 hover:text-red-400 disabled:opacity-40"
        }
      >
        <TrashIcon />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void runDelete()}
      disabled={detailBusy}
      className="rounded-xl border border-red-500/35 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:border-red-500/50 hover:bg-red-500/15 disabled:opacity-50"
    >
      {detailBusy ? "Deleting…" : "Delete contact"}
    </button>
  );
}
