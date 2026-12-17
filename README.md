# FitTrack - MERN Fitness Tracker

A full-stack fitness tracker built with **MongoDB, Express, React and Node.js**, following the project documentation (functional and non-functional requirements). Track workouts, nutrition and progress, see analytics, follow other members, get reminders and export reports.

```
mern-fitness-tracker/
├── backend/    Express + MongoDB REST API (models, routes, services, tests)
├── frontend/   React (Vite) single page app
├── docs/       User guide, developer guide, API reference, testing and security notes
└── package.json  helper scripts for running both apps
```

## Requirements

- Node.js 18 or newer
- MongoDB 6+ running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## Quick start

```bash
# 1. install everything
npm install                 # root helper (concurrently)
npm run install:all         # backend + frontend dependencies

# 2. configure the API
cp backend/.env.example backend/.env      # then edit JWT_SECRET, ENCRYPTION_KEY, MONGO_URI

# 3. (optional) load demo data: demo@fittrack.app / Demo1234, admin@fittrack.app / Demo1234
npm run seed

# 4. run API (http://localhost:5000) and web app (http://localhost:5173) together
npm run dev
```

Run them separately with `npm run dev:backend` and `npm run dev:frontend`. The Vite dev server proxies `/api` and `/uploads` to the API.

### Production

```bash
npm run build                                  # builds frontend/dist
# in backend/.env: NODE_ENV=production, SERVE_CLIENT=true, strong secrets, ENFORCE_HTTPS=true behind a TLS proxy
npm start                                      # API + built web app on one port
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API and web app with reload |
| `npm run seed` | Demo users and ~8 weeks of data |
| `npm test` | Backend (Jest) and frontend (Vitest) tests |
| `npm --prefix backend run backup` | Export every collection to `backend/backups/` |
| `npm --prefix backend run audit:security` | `npm audit` for production dependencies |
| `npm --prefix frontend run test:e2e` | Playwright end-to-end tests (see `frontend/playwright.config.js`) |
| `npm --prefix frontend run demo:video` | Records the walkthrough video (see `frontend/e2e/record-demo.cjs`) |

Integration tests need a MongoDB: they use `mongodb-memory-server` or, if set, `MONGO_TEST_URI`.

## Requirements coverage

Every point of the documentation and where it lives.

### Functional requirements

| Requirement | Implementation |
|---|---|
| **User registration**: unique username and password, name, email, profile picture | `backend/src/routes/auth.js`, `models/User.js` (unique username and email, avatar upload with type and size checks), `frontend/src/pages/Register.jsx` |
| **User login**: secure | bcrypt (12 rounds), JWT, generic error messages, account lock after 5 failed attempts, login rate limit |
| **User profiles**: picture, name, basic info; update | `routes/users.js` (`PUT /users/me`), `pages/Settings.jsx` (Profile), public profile `pages/UserProfile.jsx` |
| **Workout tracking**: create, edit, delete; exercise name, sets, reps, weights, notes; categories and tags | `models/Workout.js`, `routes/workouts.js`, `pages/Workouts.jsx` (7 categories, free tags, complete/undo) |
| **Nutrition tracking**: daily intake, meal types, food items, quantities, calories and macros | `models/Meal.js`, `routes/nutrition.js`, `pages/Nutrition.jsx` (daily ring, per meal type, history) |
| **Progress tracking**: weight, body measurements, performance metrics; graphs | `models/Progress.js`, `routes/progress.js`, `pages/Progress.jsx` (weight, measurement and metric charts) |
| **User dashboard**: recent workouts, nutrition logs, progress | `routes/dashboard.js`, `pages/Dashboard.jsx` (today's session, streak, weekly activity, goals) |
| **Workout analytics**: lifting progress, frequency, exercise history | `routes/analytics.js` (`/workouts`), `pages/Analytics.jsx` |
| **Nutrition analytics**: calorie intake, macro distribution, daily trends | `routes/analytics.js` (`/nutrition`), `pages/Analytics.jsx` |
| **Activity notifications**: workout completion, goal achievement, new followers, forum responses | `services/notify.js`; triggers in `workouts.js`, `goals.js`/`progress.js`, `users.js` (follow), `forum.js`; UI `pages/Notifications.jsx` and the bell in the header |
| **Search and filter**: workouts, nutrition entries, other users | `routes/search.js`, `pages/SearchPage.jsx`; filters on Workouts, Nutrition, Community pages |
| **Mobile responsiveness** | Responsive CSS, bottom navigation on phones (`components/Layout.jsx`, `styles/global.css`) |
| **Reporting and export**: PDF, CSV | `routes/reports.js` (pdfkit and CSV), `pages/Reports.jsx`; full JSON data export in Settings |
| **Alerts and reminders**: workouts, meal times, goals | `models/Reminder.js`, `routes/reminders.js`, `services/jobs.js` (per-minute scheduler with time zones), `pages/Reminders.jsx` |
| **User preferences**: notifications, units, theme | `pages/Settings.jsx` (Preferences, Notifications), `utils/units.js` (metric/imperial), dark/light/system theme |
| **User support**: contact, report issues, feedback | `models/Ticket.js`, `routes/support.js`, `pages/Support.jsx` (tickets with replies, admin inbox, FAQ) |
| Forum and followers (referenced by the notification requirement) | `routes/forum.js`, `pages/Community.jsx`, `PostDetail.jsx` |

### Non-functional requirements

| Requirement | Implementation |
|---|---|
| **Response time 1-2 s** | Indexed queries, pagination, response compression, lazy-loaded pages. Every response carries `X-Response-Time`; requests over 1.5 s are logged as slow. |
| **Scalability / concurrent users** | Stateless API (JWT, no server sessions), MongoDB pool of 50, indexes on every user/date query, rate limiting. Load testing is left to the deployment (see `docs/DEVELOPER.md`). |
| **Data encryption** | Passwords hashed (bcrypt). Email encrypted at rest with AES-256-GCM (keyed hash for lookups). HTTPS redirect and HSTS in production (`ENFORCE_HTTPS`). |
| **Authentication** | JWT bearer tokens, token invalidated on password change, lockout, rate limits |
| **Authorization** | Every query is filtered by the logged-in user; public data follows privacy settings; admin-only support inbox |
| **Data privacy (GDPR) and consent** | Required consent at sign up (stored with date), privacy policy page, public/private profile and per-item sharing, data export, full account deletion, `docs/DEVELOPER.md` privacy notes |
| **Reliability: uptime and backups** | `/api/health` for monitors, graceful shutdown, nightly JSON backup job with retention (`scripts/backup.js`). The 99% uptime figure is an operations target (see developer guide). |
| **Usability and accessibility (WCAG)** | Skip link, labelled form fields with error messages, visible focus, keyboard-operable dialogs, ARIA on charts and progress bars, reduced-motion support, dark and light themes |
| **Cross-browser and mobile compatibility** | Standard CSS/ES2020 build via Vite, tested layout at desktop and phone widths |
| **Horizontal scalability** | Stateless instances behind a load balancer; set `ENABLE_JOBS=true` on one instance only |
| **Logging and monitoring** | Access, app and error logs in `backend/logs/`, request ids, `/api/health` metrics |
| **Testing and QA** | Unit and integration tests (`backend/tests`), frontend unit tests, Playwright e2e (`frontend/e2e`), security testing guide (`docs/SECURITY_TESTING.md`) |
| **Documentation** | This README, `docs/USER_GUIDE.md`, `docs/DEVELOPER.md`, `docs/API.md`, in-app Help guide with FAQ |
| **Video of the working application** | `npm --prefix frontend run demo:video` records it from the running app |

### Hardware and software

Windows, MongoDB, Express, React, Node.js - as listed in the documentation. Works equally on macOS and Linux.

## Design

The look follows the supplied reference: deep forest green surfaces, sage and fern tones, and a single lime accent (`#d4f26b`) with the glowing ribbon as the signature graphic. Colour tokens live at the top of `frontend/src/styles/global.css`.

## New in this version

| Feature | Where |
|---|---|
| Starter guide for beginners: calorie/macro/water calculator (Mifflin-St Jeor), 50 exercises with steps, 87 foods incl. Pakistani dishes, sample menus, ready workout plans, plain-language glossary | `/guide`, `frontend/src/data/*` |
| Exercise and food pickers in the workout and meal forms (calories and macros fill in automatically) | Workouts, Nutrition |
| Per-meal calorie aims and "what can I eat now" ideas | Nutrition |
| Forgot password, reset by 6 digit emailed code | `/forgot-password`, `/reset-password` |
| Real-email sign up with verification code | `/verify-email` |
| Animations (page transitions, count-up numbers, confetti on completed workouts, animated rings, reduced-motion respected) and original SVG illustrations | `components/art.jsx`, `components/fx.jsx` |

### Sending real emails (SMTP)

Without SMTP settings, codes are printed in the backend terminal and shown on screen in development, and email verification is off. To send real mail, set these in `backend/.env` and restart:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your.address@gmail.com
SMTP_PASS=your-16-character-app-password
MAIL_FROM="FitTrack <your.address@gmail.com>"
```

For Gmail, turn on 2-Step Verification, then create an App Password at myaccount.google.com/apppasswords and use it as `SMTP_PASS`. Verification is then required automatically (`REQUIRE_EMAIL_VERIFICATION=true`).

### Using your own photos

All pictures are built-in illustrations. To use photos you own or have a licence for, put them in `frontend/public/photos/` and list them in `frontend/src/assets/images.js`.

### Landing page

Visitors who are not logged in see the marketing landing page at `/` (Home), plus `/features`, `/programs` and `/about`. Logged-in users still land on their dashboard at `/` and can open the landing at `/welcome`. Code lives in `frontend/src/landing/`; its styles are scoped under `.lp` so they cannot change the app. The intro video is `frontend/public/videos/`. Numbers on the page come from the real data files, so they stay accurate.
