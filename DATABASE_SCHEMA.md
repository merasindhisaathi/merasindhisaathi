# Database schema

## User
Normalized unique email, password hash excluded from default queries, role (`member|moderator|admin`), status (`active|suspended|deleted`), optional email verification timestamp, timestamps.

## Profile
Unique profile ID `MSS-YYYY-NNNNNN` backed by an atomic yearly MongoDB counter, owner reference, personal/education/profession/location fields, status, visibility, consent timestamp, timestamps. Compound search indexes cover status, visibility, gender, city and state; text index covers name, education, profession and city. Profile submissions require age 18+ and enter `submitted`.

## Activity
Actor, action, profile ID, internal-only note and timestamp for moderation decisions.

Photo, biodata, family delegate, saved profile, contact request, notification, report, consent history and verification collections are not implemented. Index creation and backups must be managed before launch.
