# Mera Sindhi Saathi

Next.js App Router community matrimonial platform foundation. Current workspace uses Next.js 16, React 19, TypeScript, Tailwind CSS 4 and MongoDB/Mongoose.

## Local setup

1. Use Node.js 26.14.0 (pinned in `.nvmrc`), Yarn 4.19.0 (pinned in `package.json` and `.yarn/releases`), and MongoDB. The deployment accepts Node.js 26.x.
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI` and a random `SESSION_SECRET` of at least 32 characters.
3. Run `yarn install --immutable` and `yarn dev`.
4. Open `http://localhost:3000`.

Registration/login and profile submission need a reachable MongoDB. Email delivery, password recovery, file storage, profile moderation UI, delegated family permissions, and contact request workflows are not yet available. Legal pages are drafts and require counsel review before launch.


## Transactional email

Registration welcome messages, password reset links, and password-change notices use the Resend Email API. Create a Resend account and API key, verify the sending domain/address in the provider, then set `RESEND_API_KEY`, `EMAIL_FROM`, and `NEXT_PUBLIC_SITE_URL` in the runtime environment. The free plan currently lists 3,000 emails per month with a 100-per-day limit; confirm the provider's current quota before production use. If mail credentials are absent, email sends are skipped and logged without blocking account registration.
## UI translation workflow

The reviewed English-to-Hindi and English-to-Sindhi phrases in `app/translations` are maintained as dictionaries. To generate translations for newly added UI strings, set `GOOGLE_TRANSLATE_API_KEY` in the shell and run `yarn translate:ui`. The script scans UI translation calls and content props, sends only missing English phrases to Google Cloud Translation, and writes generated additions under `app/translations/generated`. Existing reviewed translations are never overwritten and take precedence in the app.

This command makes an external request only when untranslated phrases exist. Google Cloud Translation supports Hindi (`hi`) and Sindhi (`sd`); machine-generated Sindhi should still be reviewed by a fluent speaker before release. See the [Google language list](https://docs.cloud.google.com/translate/docs/languages) and [translation API](https://cloud.google.com/translate/docs/reference/rest/v2/translate).
