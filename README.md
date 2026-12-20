# EngMoh Admin Dashboard

A private portfolio and business-management dashboard built with Next.js, TypeScript, Supabase Auth, and PostgreSQL.

## Features
- Password sign-in with Supabase Auth.
- Server-side admin gate backed by `public.admin_users`.
- Portfolio profile, skills, and published projects management.
- Contact message inbox and read/unread status.
- Client and work-project records.
- Quote, invoice, and receipt records.
- Business settings.
- Responsive dark admin interface.

## Local setup
1. Install Node.js 22 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Run `npm install`.
5. Run `npm run dev`.

## Security
- Only users listed in `public.admin_users` can enter the dashboard.
- Database Row Level Security remains enabled; the app does not use the service-role key.
- The public Supabase publishable key is intended for browser use; all authorization is enforced by Supabase RLS.
- Keep the service-role key out of source control and all `NEXT_PUBLIC_*` variables.

## Deployment
The app is linked to the Vercel project `eng-moh-admin-git`; pushes to `main` trigger production deployments automatically. The Vercel project has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` configured for Production, Preview, and Development.

## Existing backend
This dashboard uses the existing `eng-moh-portfolio` Supabase project and its current tables and policies. It does not alter the portfolio GitHub repository.
