"use client";

import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type Props = LinkProps & Omit<ComponentProps<typeof Link>, "href">;

/**
 * Same as next/link but shows the global loading overlay for same-origin navigations
 * (avoids the default dev “building” corner indicator feeling like the only feedback).
 */
export function LoadingLink({ href, onClick, ...rest }: Props) {
  const router = useRouter();
  const { withLoading } = useLoadingOverlay();

  return (
    <Link
      href={href}
      prefetch
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (e.button !== 0) return;

        const raw =
          typeof href === "string"
            ? href
            : `${href.pathname ?? "/"}${href.search ?? ""}${href.hash ?? ""}`;

        try {
          const resolved = raw.startsWith("http")
            ? new URL(raw)
            : new URL(raw || "/", window.location.origin);
          if (resolved.origin !== window.location.origin) return;
        } catch {
          return;
        }

        e.preventDefault();
        onClick?.(e);

        const path =
          typeof href === "string"
            ? href
            : `${href.pathname ?? "/"}${href.search ?? ""}${href.hash ?? ""}`;
        void withLoading(() => Promise.resolve(router.push(path)));
      }}
      {...rest}
    />
  );
}
