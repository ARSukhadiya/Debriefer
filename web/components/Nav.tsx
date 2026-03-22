"use client";

import { signOut } from "@/app/actions/auth";
import { LoadingLink } from "@/components/LoadingLink";
import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { usePathname } from "next/navigation";

function navItemClass(active: boolean) {
  return [
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-[var(--accent)]/18 font-semibold text-[var(--accent)]"
      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]",
  ].join(" ");
}

export function Nav() {
  const path = usePathname();
  const { withLoading } = useLoadingOverlay();

  if (path === "/setup" || path === "/login") return null;

  const onDashboard = path === "/";
  const onCapture = path.startsWith("/capture");
  const onRolodex = path.startsWith("/connections");

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <LoadingLink
          href="/"
          className="font-display text-lg tracking-tight text-[var(--ink)] transition-opacity hover:opacity-80"
        >
          Debriefer
        </LoadingLink>
        <nav className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
          <LoadingLink href="/capture" className={navItemClass(onCapture)}>
            Capture
          </LoadingLink>
          <LoadingLink href="/connections" className={navItemClass(onRolodex)}>
            Rolodex
          </LoadingLink>
          <LoadingLink href="/" className={navItemClass(onDashboard)}>
            Dashboard
          </LoadingLink>
          <button
            type="button"
            onClick={() =>
              void withLoading(async () => {
                try {
                  await signOut();
                } catch (e) {
                  if (isRedirectError(e)) throw e;
                }
              })
            }
            className="rounded-lg px-3 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]"
          >
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
