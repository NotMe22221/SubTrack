# SubTrack

SubTrack is a production-ready subscription tracker built with Next.js App Router,
TypeScript, Tailwind CSS, shadcn/ui, Supabase, React Hook Form, Zod, Recharts,
Lucide, and date-fns.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Supabase credentials are optional. Without them, choose **Explore with demo data**
to use the complete application with local-storage persistence.

## Supabase setup

1. Create a Supabase project.
2. Apply `supabase/migrations/20260724000000_subtrack_schema.sql`.
3. Add the project URL and anonymous key to `.env.local`.
4. Configure your Site URL and redirect URLs in Supabase Auth.

The schema enables row-level security on every user-owned table. Payment methods
accept only a type, display label, and optional last four digits.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```
