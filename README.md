# ASTRA OS

ASTRA OS is the ASTRA TECH business operations admin app. Supabase Auth and the
core customer, service, provider and booking workflows are connected to the
business database. Other admin modules use browser-local storage, do not sync
between devices, and are not production-ready.

## Run locally

```sh
npm install
npm run dev
```

## Supabase foundation

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase
   project's public API settings.
3. Apply the migrations in order:
   `20261222123000_multitenant_foundation.sql`,
   `20261222195000_core_module_fields.sql`, and
   `20261222195100_core_workflow_rpcs.sql`. Use the Supabase SQL Editor or
   Supabase CLI, after confirming the project has no conflicting public-schema
   tables.
4. Provision the first administrator through Supabase Auth. The example enables
   the public sign-up UI with `VITE_ENABLE_PUBLIC_SIGNUP=true`; set it to
   `false` for invite/admin-only access. Public sign-up also needs to be enabled
   in Supabase Auth settings. Keep email confirmation and abuse controls enabled.
5. Restart the Vite development server after changing environment variables.

When running with `npm run dev`, the sign-in page includes a developer-only
guest preview that opens the dashboard with local sample data and no Supabase
session. The guest option is omitted from production builds and never loads a
business workspace from Supabase.

Only the Supabase publishable/anon key belongs in this browser app. Never put a
service-role key or other server secret in a `VITE_*` variable.
`VITE_ENABLE_PUBLIC_SIGNUP` controls the sign-up UI and whether phone OTP can
create a new account. Supabase Auth settings must also allow public
registration. Enable email confirmation and configure abuse controls before
launching publicly.

## AI assistant

The floating assistant is available on the sign-in/registration screen and in
the admin app. It sends chat messages to Gemini through a Supabase Edge
Function; the Gemini key is never placed in the browser app. The assistant does
not receive dashboard records, and chat messages are not saved by this app.

1. Apply `supabase/migrations/20261222175000_ai_assistant_rate_limits.sql`.
2. Set `GEMINI_API_KEY` as a Supabase Edge Function secret. Do not add it to
   `.env.local` or any `VITE_*` variable.
3. For production, set `ALLOWED_ORIGINS` to a comma-separated list of the
   exact app origins, for example `https://admin.example.com`. Localhost
   development origins are allowed when this secret is unset.
4. Deploy the public function because it must work before sign-in:

   ```sh
   supabase functions deploy ai-assistant --no-verify-jwt
   ```

The function enforces a 20-message-per-hour limit per network address using a
hashed identifier. It sends only the conversation text to Gemini. Voice input
uses browser speech recognition and requires a supported browser and
microphone permission; use HTTPS outside localhost.

The foundation migration establishes tenant-scoped businesses, membership
roles, profiles, services, customers, providers, bookings, notes and booking
status history. Row Level Security policies and database triggers enforce
tenant access and booking status transitions. After signing in and selecting a
business, the Users, Service Management, Providers and Bookings screens load and
save their core records in Supabase; these records are kept in app memory rather
than persisted to browser storage. The dashboard calculates connected-workspace
revenue from bookings marked paid; payment transaction history and complaints
are not connected to Supabase yet. POS creates one service booking at a time.
Inventory, finance, marketing, settings and other modules remain
workspace-local and start empty in a new connected workspace. Live AI responses
also require `GEMINI_API_KEY`.
Test each workflow with the intended business roles before treating the app as
production-ready.

## Available checks

```sh
npm run build
npm run lint
```
