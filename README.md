# Debriefer

Web app for capturing events and connections (Bay Area–focused event intelligence). The UI is a **Next.js** application; data lives in **Supabase** (PostgreSQL + Auth).

## Repository layout

| Path | Purpose |
|------|---------|
| `web/` | Next.js 16 app (App Router, TypeScript, Tailwind) |
| `supabase/migrations/` | SQL migrations for schema and policies |

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (LTS recommended)
- A [Supabase](https://supabase.com/) project
- Optional: [Supabase CLI](https://supabase.com/docs/guides/cli) to apply migrations from the terminal

## Quick start

### 1. Database

Create a Supabase project, then run the SQL in `supabase/migrations/` in order (`001_initial.sql`, then `002_connection_roles.sql`) using the Supabase SQL editor, or:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

(Use whatever workflow you prefer; the migrations are the source of truth.)

### 2. Web app

```bash
cd web
npm ci
cp .env.local.example .env.local
```

Edit `.env.local` with your project URL and anon key from Supabase **Project Settings → API**.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts (from `web/`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | ESLint |

## Environment variables

Defined in `web/.env.local.example`. Never commit real keys; copy the example file and fill in values locally.

## License

Add a `LICENSE` file in the repository root if you want to specify terms for others.
