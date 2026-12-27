# AutoLog

Voice-first digital garage for drivers in Saudi Arabia (Arabic + English).

| Path | What |
|---|---|
| `apps/mobile` | Expo (React Native) app: iOS, Android and web from one codebase |
| `apps/web` | Next.js static site: public website (EN at `/`, AR at `/ar/`), workshop portal (`/workshop/`), admin portal (`/admin/`) |
| `packages/core` | Shared TypeScript logic: types, offline EN/AR parser, reminder & warranty rules (unit-tested) |
| `supabase/migrations` | Postgres schema with row-level security |
| `supabase/functions/voice-extract` | Edge function: speech-to-text + Claude structured extraction |

## Run locally
```bash
npm install
npm test                       # core logic tests
cd apps/mobile && npx expo start   # scan QR with Expo Go, or press w for web
```
Without `.env` the app runs in local mode (data on device only, typed voice input uses the on-device parser).

## Connect Supabase
1. Create a project at supabase.com (region: closest to KSA, e.g. Frankfurt or Mumbai).
2. `npx supabase link --project-ref <ref>` then `npx supabase db push` (applies all files in `supabase/migrations`, including the v0.3 documents table).
3. Auth → Providers → Email: keep it on with **Confirm email** enabled. The app uses 6-digit codes, not links, so it works the same on web, iOS and Android. In Auth → Email Templates, put `{{ .Token }}` in **Confirm signup**, **Magic Link** and **Reset Password** (for example "Your AutoLog code: {{ .Token }}"). Set Auth → URL Configuration → Site URL to `https://autolog.pextrd.com`.
   - Optional Google/Apple sign-in (web): enable the provider in Supabase, add the site URL to its redirect URLs, then set `EXPO_PUBLIC_AUTH_PROVIDERS=google,apple`.
   - Until the URL and anon key are set, the app hides every sign-in form and shows "Accounts are coming soon".
4. Copy `apps/mobile/.env.example` to `.env` and fill in the project URL and the **publishable key** (`sb_publishable_…`, Settings → API Keys). The legacy anon key also works, but Supabase is deprecating it.
5. Voice: `npx supabase secrets set ANTHROPIC_API_KEY=... STT_API_KEY=...` then `npx supabase functions deploy voice-extract`. The function reads the new secret key (`SUPABASE_SECRET_KEYS`) and falls back to the legacy service_role key; it checks the caller's sign-in itself (`verify_jwt = false` in `supabase/config.toml`).

## Device → cloud move
People who used the app without an account keep their garage in the browser/device. After they sign in, Home offers **Move to my account**, which copies cars, records, invoices, warranties, reminders, mileage and documents into Supabase and then clears the device copy (kept if any invoice photo fails to upload).

## Deploy the web app to Hostinger (any plan)
```bash
cd apps/mobile && npx expo export --platform web
```
Upload the contents of `apps/mobile/dist/` plus `deploy/hostinger/.htaccess` into `public_html` (or the subdomain's folder) with hPanel → File Manager. Enable SSL in hPanel.

## Deploy the public site and portals
```bash
npm run build:web      # writes apps/web/out
```
Upload the contents of `apps/web/out/` plus `deploy/hostinger/site.htaccess` renamed to `.htaccess` into the site's folder. `NEXT_PUBLIC_APP_URL` sets where "Open the app" points (default `https://autolog.pextrd.com`).

The workshop and admin portals currently run in **sample mode**: fictional data, actions saved only in the browser, `noindex`. Before they use real data they need sign-in with a `workshop` / `admin` role checked by row-level security; the pages must never be the only access control.

## Mobile stores
`npx eas-cli build -p ios|android` then `eas submit`. Needs Apple Developer (USD 99/yr) and Google Play (USD 25 once).
