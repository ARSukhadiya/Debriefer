export default function SetupPage() {
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-6 px-6 py-20">
      <h1 className="font-display text-3xl text-[var(--ink)]">Connect your database</h1>
      <p className="text-[var(--muted)] leading-relaxed">
        Debriefer needs Supabase environment variables. Create a project at{" "}
        <a
          href="https://supabase.com/dashboard"
          className="text-[var(--accent)] underline-offset-2 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          supabase.com
        </a>
        , run the SQL in{" "}
        <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-sm">
          supabase/migrations/001_initial.sql
        </code>{" "}
        and then{" "}
        <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-sm">
          002_connection_roles.sql
        </code>{" "}
        (Rolodex role tags + phone), then add keys to{" "}
        <code className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-sm">
          web/.env.local
        </code>
        :
      </p>
      <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
        {`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...`}
      </pre>
      <p className="text-sm text-[var(--muted)]">
        Copy{" "}
        <code className="rounded bg-[var(--surface-2)] px-1 py-0.5">.env.local.example</code> in
        the <code className="rounded bg-[var(--surface-2)] px-1 py-0.5">web</code> folder and
        restart <code className="rounded bg-[var(--surface-2)] px-1 py-0.5">npm run dev</code>.
      </p>
      <p className="text-sm text-[var(--muted)] leading-relaxed">
        In Supabase → Authentication → URL configuration, set Site URL to{" "}
        <code className="rounded bg-[var(--surface-2)] px-1 py-0.5">http://localhost:3000</code> and
        add redirect{" "}
        <code className="rounded bg-[var(--surface-2)] px-1 py-0.5">http://localhost:3000/auth/callback</code>
        . Enable Email (magic link) and optionally Google under Providers.
      </p>
    </div>
  );
}
