import { ConnectionCreateForm } from "@/components/ConnectionCreateForm";
import { LoadingLink } from "@/components/LoadingLink";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add person · Debriefer",
};

export default function NewConnectionPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10">
      <LoadingLink
        href="/connections"
        className="text-sm text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
      >
        ← Rolodex
      </LoadingLink>
      <h1 className="mt-6 font-display text-3xl text-[var(--ink)]">Add someone</h1>
      <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
        Capture who they are and how to reach them — you can link them to events anytime from an
        event page.
      </p>

      <ConnectionCreateForm />
    </main>
  );
}
