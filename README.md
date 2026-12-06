# Mera Sindhi Saathi

Next.js App Router community matrimonial platform foundation. Current workspace uses Next.js 16, React 19, TypeScript, Tailwind CSS 4 and MongoDB/Mongoose.

## Local setup

1. Use Node.js 20 or later and MongoDB.
2. Copy `.env.example` to `.env.local` and set `MONGODB_URI` and a random `SESSION_SECRET` of at least 32 characters.
3. Run `yarn install` and `yarn dev`.
4. Open `http://localhost:3000`.

Registration/login and profile submission need a reachable MongoDB. Email delivery, password recovery, file storage, profile moderation UI, delegated family permissions, and contact request workflows are not yet available. Legal pages are drafts and require counsel review before launch.
