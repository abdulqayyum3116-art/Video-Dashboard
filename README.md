# ContentFlow

A small video publishing operations dashboard for Hamza, Nabeel, and management. It stores Google Drive delivery links and tracks publication on Facebook/Instagram, YouTube, LinkedIn, and Threads.

## Local setup

1. Create a free Supabase project.
2. Open **SQL Editor** and run `supabase/migrations/202611270001_create_videos.sql`.
3. In **Authentication → Providers → Email**, keep email/password enabled and turn off new-user sign-ups.
4. In **Authentication → Users**, create one shared team user.
5. Copy `.env.example` to `.env.local` and add the project URL and anon key from **Project Settings → API**.
6. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and sign in with the shared user.

## Deploy to Vercel

1. Push this project to a Git repository and import it in Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to Production, Preview, and Development environments. The older `NEXT_PUBLIC_SUPABASE_ANON_KEY` name is also supported.
3. Deploy. Add the production URL to Supabase **Authentication → URL Configuration → Site URL**.

Vercel Hobby is intended for personal/non-commercial use. Use an appropriate Vercel plan if this dashboard is operated commercially.

## Commands

- `npm run dev` — local development
- `npm run typecheck` — TypeScript validation
- `npm test` — utility tests
- `npm run build` — production build
