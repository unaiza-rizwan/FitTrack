# Testing and security testing

## Automated tests
| Level | Where | Run |
|---|---|---|
| Unit | `backend/tests/unit`, `frontend/src/**/*.test.js` | `npm test` |
| Integration (HTTP + database) | `backend/tests/integration/api.test.js` | `npm --prefix backend test` (needs MongoDB binary download or `MONGO_TEST_URI`) |
| End to end (browser) | `frontend/e2e/app.spec.js` | `npm --prefix frontend run test:e2e` |

The integration suite covers registration rules, encrypted email, login lockout, per-user data isolation, NoSQL operator injection, workout/meal/progress/goal flows, notifications, reminders scheduling, search, CSV and PDF export, data export and account deletion.

## Regular security assessment checklist
Run before every release and on a schedule (for example quarterly):
1. `npm --prefix backend run audit:security` and `npm --prefix frontend audit --omit=dev`. Fix high and critical findings.
2. Confirm production secrets are set and different per environment; HTTPS enforced; `NODE_ENV=production`.
3. Authorization: with two accounts, try reading and changing the other account's workouts, meals, progress, goals, reminders and tickets by id. Expect 404 or 403.
4. Authentication: brute force the login (expect 423 after 5 tries and 429 from the rate limiter); reuse an old token after a password change (expect 401).
5. Input handling: send `$ne`/`$gt` operators in JSON, oversized bodies, wrong file types as avatars, and script tags in text fields (React escapes output; exported CSV cells starting with `=` are prefixed).
6. Headers: check responses with a scanner such as `securityheaders.com` or OWASP ZAP baseline scan.
7. Dependencies and containers: enable Dependabot or Renovate.
8. Penetration test: commission an external test (or run OWASP ZAP full scan against a staging copy) at least yearly, and record findings and fixes.
