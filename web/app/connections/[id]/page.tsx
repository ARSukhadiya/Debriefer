import { getConnection } from "@/app/actions/connections";
import { ConnectionDeleteButton } from "@/components/ConnectionDeleteButton";
import { ConnectionUpdateForm } from "@/components/ConnectionUpdateForm";
import { LoadingLink } from "@/components/LoadingLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = await getConnection(id);
  return { title: c ? `${c.full_name} · Rolodex` : "Debriefer" };
}

export default async function ConnectionDetailPage({ params }: Props) {
  const { id } = await params;
  const connection = await getConnection(id);
  if (!connection) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10">
      <LoadingLink
        href="/connections"
        className="text-sm text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
      >
        ← Rolodex
      </LoadingLink>
      <h1 className="mt-6 font-display text-3xl text-[var(--ink)]">{connection.full_name}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Full profile & contact details</p>

      <div className="mt-10">
        <ConnectionUpdateForm connection={connection} />
      </div>

      <section className="mt-14 border-t border-[var(--border)] pt-10">
        <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Danger zone
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Permanently remove this person. They will disappear from the Rolodex and from every event
          they were linked to.
        </p>
        <div className="mt-4">
          <ConnectionDeleteButton
            connectionId={connection.id}
            fullName={connection.full_name}
            layout="detail"
          />
        </div>
      </section>
    </main>
  );
}
