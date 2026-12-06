# Architecture

- UI: Next.js App Router, React 19, TypeScript, Tailwind CSS 4.
- API: Next.js Route Handlers and Zod input validation.
- Database: MongoDB/Mongoose; users, profiles and moderation activity are separate collections. Search filters status/visibility in the DB and is paginated.
- Authentication: bcrypt password hashes, signed seven-day JWT session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production); server-side user status and role lookup.
- Storage/email: not configured.

For production, add a shared rate limiter, session revocation, file-storage adapter, monitoring and a tested index/backup procedure. Admin roles must be bootstrapped by a trusted operator directly in the database; no public role assignment endpoint exists.
