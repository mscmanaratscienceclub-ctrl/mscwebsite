# Manarat Science Club — local rebuild

This is a rebuild of the Manarat Science Club website. It uses Next.js and a Supabase Postgres database: content, accounts, sessions, and profiles live in the hosted project, while uploaded images stay in `public/uploads`. Auth is local (scrypt hashes and session rows), so no external auth, mail, or analytics service is used.

## Included

- Public landing page based on the original club content and event data
- Journal listing and individual article pages
- Local email/password accounts with salted scrypt hashes and database-backed sessions
- Roles: `member`, `editor`, and `admin`
- One club profile per account, created with the account and editable at `/profile`
- Admin accounts desk for creating accounts, changing roles, and deleting accounts
- Admin content desk for posts, form definitions, and collected responses
- Schema-driven public forms, seeded with the STEM Fest volunteer application
- Original club image assets retained locally in `public/club-assets/`

## Run locally

```bash
npm install
npm run dev
```

Then initialise sample content once in development:

```bash
curl -X POST http://localhost:3000/api/setup
```

On PowerShell use `Invoke-WebRequest -Method POST http://localhost:3000/api/setup` instead.

The development administrator is `admin@msc.local` with password `change-me-now`. The bootstrap route is disabled in production builds.

## Local data

- `DATABASE_URL` is the Supabase pooler connection string for role `msc_app`, kept in `.env.local` (untracked) because it carries the password. The schema is applied once as a Supabase migration; the app never creates or alters tables at runtime.
- Passwords are salted scrypt hashes (`src/libs/Password.ts`) stored in the `users` table. Sessions are rows in the `sessions` table, referenced by the `msc_session` HTTP-only cookie.
- Club details and profile photos are stored in `user_profiles`, keyed by `user_id`. Existing accounts are backfilled with an empty profile when the database opens, and join applications seed class, section, phone, and department.
- Uploaded images live in Tigris object storage (`src/libs/Storage.ts`). Public art such as post covers goes to the `msc-public` bucket, which was created with a `public-read` ACL so it is served from `https://msc-public.t3.tigrisfiles.io/<key>`; profile photos go to the private `msc-private` bucket and are streamed by `src/app/media/[key]/route.ts`, which only answers signed-in visitors. `/api/upload` takes a `scope` of `public` or `private` and defaults to private.
- Object storage credentials sit in `.env.local` as `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`; the bucket names are `IMAGES_PUBLIC_BUCKET` and `IMAGES_PRIVATE_BUCKET`, and public objects are read from `IMAGES_PUBLIC_DOMAIN` (`t3.tigrisfiles.io` by default).
- Row level security is on for every table with a single `msc_app` policy, so the anon key exposed by Supabase cannot read the data. Use the MCP tools or the dashboard for ad-hoc SQL.
- Tests set `DATABASE_URL=memory:` and run against an in-process Postgres (PGlite), so the unit run needs no server and never touches hosted data.
- The data model lives in `src/models/Schema.ts` and `src/libs/Database.ts`; content queries are in `src/libs/Store.ts`, profiles in `src/libs/Profiles.ts`, and account administration in `src/libs/Accounts.ts`. Route UI, server actions, and data access are separated into `src/app`, `src/actions`, and `src/libs` to make later changes contained.
