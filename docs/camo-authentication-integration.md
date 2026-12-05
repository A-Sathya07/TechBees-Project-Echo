# CAMO Authentication Integration — RAGSHIELD

**Status:** Frontend and backend integration are implemented locally. The database migration and provider settings still need to be applied in Supabase.  
**Updated:** December 5, 2026  
**Stack:** React, Supabase Auth, Supabase Postgres, Flask

## What is implemented

- The sign-in screen is the default view. It supports email/password and username/password.
- **Create New User** opens account creation with name, username, email, password, and confirmation.
- Passwords are created and verified only by Supabase Auth; the app never stores them in a custom table.
- Successful registration returns to sign-in. RAGSHIELD currently requires email confirmation, so the user is told to verify their email before signing in.
- Google sign-in uses Supabase OAuth and redirects back to the current app origin.
- Supabase manages and refreshes the browser session. Signing out clears the Supabase session.
- A Flask endpoint resolves usernames privately and asks Supabase Auth to verify the password. It returns the session tokens to the browser; it does not reveal account emails for unknown usernames.
- The profile endpoint loads the signed-in user’s RAGSHIELD profile.
- The profile model follows the live schema: `public.users` has `id`, `tenant_id`, `full_name`, `email`, and `role`; `public.tenants` has `id` and `organization_name`.
- New accounts receive their own tenant workspace. The `users.role` database default is retained.
- Tenant-scoped chat and document uploads now use `tenant_id`; the previous backend expected a `company` column that does not exist in this project.

## Supabase database migration

Apply [`20261205120000_camo_auth_profiles.sql`](../supabase/migrations/20261205120000_camo_auth_profiles.sql) to the RAGSHIELD Supabase project before creating accounts. It adds a unique, case-insensitive username; creates a profile and tenant row for each new Supabase Auth user; and grants users access only to their own profile row. The account-creation trigger lives in a non-exposed `private` schema.

The migration has not been applied remotely from this checkout. The connected Supabase app exposes project permissions in this session, but no database SQL execution action is available here.

## Team workspace and organization roles

Apply [`20261205193709_camo_team_workspace_features.sql`](../supabase/migrations/20261205193709_camo_team_workspace_features.sql) after the auth profile migration. Creating an organization during signup makes the creator its admin and gives the organization a team code. Signing up with an existing code joins that organization as a member. Google sign-in creates a workspace automatically; a user can join an existing team from the Team page with its code.

The existing Team page contains the member list and invite code. Admin-only controls appear inside the existing Tasks and Deadlines modules, and only admins see the remove-member action. Notifications and direct/group messages are stored by organization. Dashboard layout preferences are stored per user.

The workspace tables have RLS enabled and are accessible only to the server-side service role. The Flask API validates the Supabase access token and checks the profile's database role and tenant before returning or changing workspace records. Never expose `SUPABASE_SECRET_KEY` in the frontend.

## Local configuration

`frontend/.env.local` is ignored by Git and was populated from the project’s existing Supabase URL and publishable key. Restart Vite after changing environment values.

For another machine, copy `frontend/.env.example` to `frontend/.env.local` and set:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
VITE_API_BASE_URL=http://localhost:5000
```

The publishable key is intended for browser use. Never put `SUPABASE_SECRET_KEY`, a service-role key, or a Google client secret in a `VITE_` variable.

The Flask backend reads `backend/.env`. Its required variables are listed in `backend/.env.example`. `FRONTEND_ORIGINS` can contain a comma-separated list of allowed front-end origins for deployment.

## Remaining Supabase configuration

The live project settings currently show email signup enabled, email confirmation enabled, and Google sign-in disabled.

1. Apply the SQL migration above in the RAGSHIELD project.
2. In Supabase **Authentication → Sign In / Providers → Google**, enable Google and enter a Google Cloud OAuth web client ID and client secret. Those credentials were not present in this repository or its environment.
3. In Google Cloud, register the Supabase callback URL shown by the Google provider setup.
4. In Supabase **Authentication → URL Configuration**, set the app Site URL and allow the exact local and production app origins used for the post-login redirect. The current project has no configured Site URL.
5. Set `VITE_API_BASE_URL` and `FRONTEND_ORIGINS` to the deployed app/backend URLs when deploying.

Google OAuth cannot complete until the provider credentials and redirect URLs are configured. Email/password sign-up and sign-in depend on the database migration being applied first.

## Account and data behavior

- Account registration sends `full_name` and normalized `username` as Supabase Auth metadata. The database trigger copies profile fields and creates a private workspace.
- Confirmation passwords are checked in the browser and never sent to Supabase.
- Username uniqueness is enforced by a database unique index, so simultaneous sign-ups cannot claim the same username.
- The username endpoint returns the same error for a missing username and an incorrect password.
- RAG requests continue to derive tenant scope from the authenticated user’s `tenant_id`.
- New Google users receive a name from the Google profile and a separate workspace. They can sign in by email; username login is available to accounts that choose a username during registration.

## Files changed

- `frontend/src/App.jsx` — auth screens, login/signup flows, session restore, OAuth, and profile loading.
- `frontend/src/styles.css` — team directory, task/deadline forms, notifications, and direct/group messaging UI.
- `frontend/src/supabase.js` — browser client using the publishable key only.
- `backend/routes/auth.py` — email/username login and authenticated profile endpoints.
- `backend/routes/workspace.py`, `backend/app.py` — authenticated workspace API, team membership, role checks, tasks, deadlines, notifications, messages, and saved layouts.
- `backend/database/queries.py` — query the actual RAGSHIELD user columns.
- `backend/routes/chat.py`, `backend/routes/documents.py`, `backend/database/upload.py` — use tenant IDs instead of the nonexistent company field.
- `supabase/migrations/20261205120000_camo_auth_profiles.sql` — profile and username schema change.
- `supabase/migrations/20261205193709_camo_team_workspace_features.sql` — team codes and roles, per-user layouts, shared task/deadline data, notifications, and conversations.
