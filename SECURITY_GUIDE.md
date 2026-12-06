# Security notes

Implemented controls: bcrypt password hashing, signed expiring HTTP-only/SameSite cookies, Secure cookies in production, DB-backed account status and role checks, backend ownership checks, Zod validation, profile private-by-default, explicit profile submission consent, private admin notes, and search/detail responses omit date of birth and contact details.

Outstanding before production: distributed abuse monitoring beyond the MongoDB-backed login/registration limits, trusted-proxy IP configuration, email verification and password recovery, revocable sessions, CSRF threat review, moderation appeals, reporting, account export/deletion, consent withdrawal/history, secure photo/document uploads, security headers/CSP, audit completeness, incident response and security testing. Legal pages are drafts. No compliance claim is made for India’s DPDP Act or rules; obtain qualified legal review.

