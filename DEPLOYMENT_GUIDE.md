# Deployment preparation

No production deployment has been performed. Configure a supported Node host, HTTPS, restricted MongoDB access, `MONGODB_URI`, strong unique `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL`. Before inviting users, add shared rate limiting, email verification/recovery, secure storage, monitoring, canonical redirects, backups and restore drills. Do not point production DNS to this app until moderation, privacy/legal review, incident response and security work is complete.
