"use client";

import { useLoadingOverlay } from "@/components/LoadingOverlayProvider";
import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const { withLoading, isLoading } = useLoadingOverlay();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/";
  const err = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function onMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const { error } = await withLoading(async () => {
      const supabase = createClient();
      const origin = window.location.origin;
      return supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
    });
    setStatus(error ? error.message : "Check your email for the magic link.");
  }

  async function onGoogle() {
    const { error } = await withLoading(async () => {
      const supabase = createClient();
      const origin = window.location.origin;
      return supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
    });
    if (error) {
      setStatus(error.message);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-8 px-6 py-16">
      <div className="space-y-2 text-center">
        <h1 className="font-display text-3xl text-[var(--ink)]">Welcome back</h1>
        <p className="text-sm text-[var(--muted)]">
          Your event notes stay in your Supabase project — private to your account.
        </p>
      </div>

      {err === "auth" && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-sm text-red-200">
          Sign-in did not complete. Try again.
        </p>
      )}

      <button
        type="button"
        onClick={onGoogle}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-2)] disabled:opacity-50"
      >
        Continue with Google
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[var(--border)]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-widest text-[var(--muted)]">
          <span className="bg-[var(--bg)] px-3">or email</span>
        </div>
      </div>

      <form onSubmit={onMagicLink} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            Email
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] outline-none ring-[var(--accent)] transition placeholder:text-[var(--muted)] focus:ring-2"
            placeholder="you@company.com"
            autoComplete="email"
          />
        </label>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-semibold text-[var(--accent-ink)] transition hover:brightness-110 disabled:opacity-50"
        >
          {isLoading ? "Sending…" : "Email me a magic link"}
        </button>
      </form>

      {status && (
        <p className="text-center text-sm text-[var(--muted)]" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
