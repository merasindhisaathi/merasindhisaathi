# Development guide

Use Node.js 20+ and Yarn 4 (`nodeLinker: node-modules`). Install with `yarn install`. Copy `.env.example` to `.env.local`, set a local `MONGODB_URI` and a random `SESSION_SECRET` of 32+ characters, then use `yarn dev`.

Run `yarn tsc --noEmit`, `yarn lint`, and `yarn build`. Registration, profile APIs and moderation require MongoDB. Never use production member data locally. To bootstrap the first moderator, a trusted operator must update the account role directly in the database; audit this operation and never expose role changes through a public API.
