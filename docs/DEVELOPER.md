# Developer guide

## Architecture
- **Backend** (`backend/src`): Express 4, Mongoose 8. `app.js` wires middleware and routes, `server.js` connects to MongoDB, starts background jobs and handles shutdown. `routes/*` hold route handlers (validation with express-validator, authorization by always filtering on `req.user`). `models/*` are Mongoose schemas with indexes. `services/notify.js` creates notifications (respecting user preferences) and syncs goals. `services/jobs.js` runs the reminder scheduler (every minute) and the nightly backup.
- **Frontend** (`frontend/src`): React 18, React Router, Axios, Recharts, plain CSS design tokens. `context/` holds auth and toasts, `components/` shared UI, `pages/` one file per screen, `utils/` helpers (units, formatting, data hook).
- Data is stored in metric units and converted in the browser (`utils/units.js`). Dates are stored as UTC midnight of the user's calendar day.

## Configuration (`backend/.env`)
See `.env.example`. In production the server refuses to start with the default `JWT_SECRET` or `ENCRYPTION_KEY`. **Do not change `ENCRYPTION_KEY` after users exist** (stored emails would become unreadable); to rotate, decrypt with the old key and re-encrypt.

## Security design
- Passwords: bcrypt, 12 rounds. Lockout for 15 minutes after 5 failures. JWTs stop working after a password change.
- Email: AES-256-GCM at rest plus an HMAC-SHA256 blind index for unique lookup (`utils/crypto.js`).
- Transport: helmet, HSTS in production, optional http to https redirect (`ENFORCE_HTTPS`). Terminate TLS at a reverse proxy (nginx, a cloud load balancer).
- Input: express-validator on every write, `express-mongo-sanitize`, 1 MB body limit, image uploads limited to JPG/PNG/WebP up to 2 MB with random file names, CSV export neutralises spreadsheet formulas.
- Abuse: global, login and register rate limits.
- Authorization: user-owned resources are always queried with `{ user: req.user._id }`; other users' data is only exposed through `/users/:id` according to privacy settings.

## Privacy (GDPR)
Consent is mandatory at sign up and stored with a timestamp and policy version. Members control profile visibility and sharing, can export all data (`GET /users/me/export`) and delete the account with all related records (`DELETE /users/me`). Notifications expire after 90 days. Adapt the policy text (`frontend/src/pages/Privacy.jsx`) to your organisation before going live.

## Logging and monitoring
`backend/logs/access.log`, `app.log`, `error.log` (JSON lines). Every response has `X-Request-Id` and `X-Response-Time`. `GET /api/health` returns 503 when the database is down, so uptime monitors and load balancers can use it. Wire the logs and health endpoint to your monitoring stack in production.

## Backups and uptime
`npm run backup` (and the 02:00 nightly job) writes each collection to `backend/backups/<timestamp>/`, pruned after `BACKUP_RETENTION_DAYS`. In production also use your provider's snapshots (Atlas) or `mongodump`, and store backups off the server. A 99% uptime target needs redundancy (multiple API instances and a replica set); announce maintenance in advance.

## Horizontal scaling
The API keeps no state in memory, so run several instances behind a load balancer. Uploaded avatars are stored on disk under `backend/uploads`; with several instances use shared storage or an object store. Set `ENABLE_JOBS=true` on a single instance so reminders and backups run once.

## Performance
Compound indexes cover the main queries (user + date, status, category, tags). Lists are paginated, responses compressed, pages lazy-loaded. For capacity planning run a load test (for example `autocannon` against `/api/dashboard` with a seeded account) against your own infrastructure.

## Adding a feature
1. Model in `backend/src/models`, route in `backend/src/routes`, register it in `app.js`.
2. Integration test in `backend/tests/integration`.
3. Page in `frontend/src/pages`, route in `App.jsx`, nav entry in `components/Layout.jsx`.
