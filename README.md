# AutoLog

Voice-first digital garage for drivers in Saudi Arabia (Arabic + English).

| Path | What |
|---|---|
| `apps/mobile` | Expo (React Native) app: iOS, Android and web from one codebase |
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
3. Auth → Email: enable "Email OTP" (6-digit code). Edit the "Magic Link" email template to show `{{ .Token }}`.
4. Copy `apps/mobile/.env.example` to `.env` and fill in URL + anon key.
5. Voice: `npx supabase secrets set ANTHROPIC_API_KEY=... STT_API_KEY=...` then `npx supabase functions deploy voice-extract`.

## Device → cloud move
People who used the app without an account keep their garage in the browser/device. After they sign in, Home offers **Move to my account**, which copies cars, records, invoices, warranties, reminders, mileage and documents into Supabase and then clears the device copy (kept if any invoice photo fails to upload).

## Deploy the web app to Hostinger (any plan)
```bash
cd apps/mobile && npx expo export --platform web
```
Upload the contents of `apps/mobile/dist/` plus `deploy/hostinger/.htaccess` into `public_html` (or the subdomain's folder) with hPanel → File Manager. Enable SSL in hPanel.

## Mobile stores
`npx eas-cli build -p ios|android` then `eas submit`. Needs Apple Developer (USD 99/yr) and Google Play (USD 25 once).
