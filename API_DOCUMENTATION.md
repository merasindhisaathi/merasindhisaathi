# Implemented API

Requests and errors use JSON. Authenticated routes use the HTTP-only session cookie.

- `POST /api/auth/register`: create member account, hash password, begin session; limited to 8 attempts per trusted client address per 15 minutes.
- `POST /api/auth/login`: verify password and begin session; limited to 10 attempts per client address and email per 15 minutes.
- `POST /api/auth/logout`: clear session cookie.
- `GET /api/auth/me`: return current account summary.
- `GET /api/profiles`: signed-in, paginated search for `active`/`verified` and `members` visibility. Filters: gender, city, state. Responses omit date of birth and contact details.
- `POST /api/profiles`: create an authorized profile with consent; new status is `submitted`.
- `GET /api/profiles/{profileId}`: owner or eligible member view; returns age rather than birth date.
- `PUT /api/profiles/{profileId}`: owner-only edit; resubmits for moderation.
- `GET /api/admin/profiles`: moderator/admin review queue.
- `PATCH /api/admin/profiles`: approve, reject or request updates. Approval sets `active`, never `verified`; actions are written to the internal Activity collection.

No email, password recovery, upload, contact-request, report, saved-profile, account-deletion or user-management endpoints exist yet.

