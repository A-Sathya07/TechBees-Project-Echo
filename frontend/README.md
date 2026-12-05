# CAMO workspace

React and Flask workspace app with Supabase Auth and tenant-scoped team data.

## Run locally

```sh
npm install
npm run dev
```

Set `frontend/.env.local` from `.env.example` and run the Flask backend from `backend/` with its `.env` configured.

## Team workspace features

- Create an organization during account signup. The creator becomes the organization admin and receives a team code.
- Employees sign up with that code to join the organization. A signed-in user can also join from the Team page.
- Dashboard module order, size, and zoom save per user account in Supabase.
- Admins assign tasks and add shared deadlines inside the existing Tasks and Deadlines modules.
- Everyone can view team members and send direct or group messages. Only admins can remove members.
- Task assignments, deadlines, and messages create in-app notifications.

## Supabase setup

Apply these migrations in order to the RAGSHIELD Supabase project:

1. `supabase/migrations/20261205120000_camo_auth_profiles.sql`
2. `supabase/migrations/20261205193709_camo_team_workspace_features.sql`

The Flask backend must keep `SUPABASE_SECRET_KEY` server-side. The frontend uses only the Supabase publishable key. The workspace API verifies Supabase access tokens and checks organization membership and the database-backed admin role.

Email confirmation and Google OAuth still depend on the matching Supabase Auth provider settings and allowed redirect URLs.
