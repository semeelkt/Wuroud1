**Supabase Setup (Wuroud1)**

This file explains how to provision the minimal schema for Supabase and configure the app to use Supabase as the primary data store.

- Environment variables used by the app (set these in Vercel or locally):
  - `VITE_SUPABASE_URL` — your Supabase project's URL
  - `VITE_SUPABASE_ANON_KEY` — the anon/public key (for client-side usage)

1) Apply the schema

Using the Supabase CLI (recommended):

```bash
supabase db remote set <PROJECT_REF>
supabase db push --file supabase/schema.sql
```

Or use psql directly (you can get the connection string from the Supabase project settings):

```bash
psql <CONNECTION_STRING> -f supabase/schema.sql
psql <CONNECTION_STRING> -f supabase/seed.sql   # optional seed
```

2) Seed data (optional)

Apply `supabase/seed.sql` with the same technique above to insert a sample product and order.

3) Client usage

`src/lib/app-params.js` already reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
`src/api/storeApi.js` prefers Supabase if those env vars are present, then falls back to the local API and finally to the Base44 SDK.

4) Notes

- The schema uses `pgcrypto`'s `gen_random_uuid()` extension; enabling `pgcrypto` is included in `schema.sql`.
- Adjust column types or add constraints/indexes as needed for your workload.

5) Convenience npm scripts

- You can apply the schema and seed using `psql` and the `SUPABASE_DB_URL` env var (set this to your project's connection string):

```bash
npm run db:apply-schema
npm run db:seed
```

- If you prefer the Supabase CLI, you can push migrations with:

```bash
npm run supabase:push
```

Set the `SUPABASE_DB_URL` environment variable in your environment or CI when running the `db:*` scripts.
