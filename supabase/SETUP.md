# Supabase setup

Use Node.js 22 or newer.

1. Run [`schema.sql`](./schema.sql) in the Supabase SQL Editor.
2. Create an Auth user for each newsroom administrator. Disable public sign-ups in Supabase Auth.
3. Set `SUPABASE_ADMIN_EMAIL` to an administrator email. Multiple allowlisted addresses may be comma-separated. Alternatively, set `app_metadata.role` to `admin` for an Auth user using a trusted server/admin workflow; never use editable `user_metadata` as an authorization role.
4. Copy `.env.example` to `.env.local` and fill in the project URL, anon key, service-role key, and admin email. Keep the service-role key server-only.
5. Start the app. On the first configured database read, existing JSON-backed articles, videos, categories and ad slots are imported once into their PostgreSQL tables. Later newsroom changes are stored in Supabase.

Article images are compressed to WebP in the browser when supported and uploaded to the public `news-images` Storage bucket. The upload API checks the Supabase Auth admin session before using the server-side service key.

Required deployment environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ADMIN_EMAIL` (or `SUPABASE_ADMIN_EMAILS`)
- `NEXT_PUBLIC_SITE_URL` (recommended for canonical SEO URLs)
