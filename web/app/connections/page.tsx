import { listAllConnections } from "@/app/actions/connections";
import { ConnectionsRosterClient } from "@/components/ConnectionsRosterClient";
import { LoadingLink } from "@/components/LoadingLink";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rolodex · Debriefer",
  description: "Your master list of people met at events.",
};

export default async function ConnectionsMasterPage() {
  const connections = await listAllConnections();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
      <div className="mb-6">
        <LoadingLink
          href="/"
          className="text-sm text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
        >
          ← Dashboard
        </LoadingLink>
      </div>
      <ConnectionsRosterClient connections={connections} variant="master" />
    </main>
  );
}
