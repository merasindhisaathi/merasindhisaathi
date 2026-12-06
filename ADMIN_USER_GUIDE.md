# Admin guide

The review queue is at `/admin`. Access requires a database account role of `admin` or `moderator`. Roles are never accepted from client input; role bootstrapping currently requires a trusted database operator. Review submitted profiles and choose approve, request updates, or reject. Approval marks a profile `active` only; it does not verify identity. Internal moderation notes are stored separately from public profile data.
