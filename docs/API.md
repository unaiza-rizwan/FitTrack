# API reference

Base URL `http://localhost:5000/api`. JSON in and out. Send `Authorization: Bearer <token>` on everything except register, login and health. The client also sends `x-today: YYYY-MM-DD` (its local date) so "today" is correct for the user's time zone.

Errors: `{ "success": false, "message": "...", "details": [{ "field", "message" }], "requestId": "..." }` with status 400, 401, 403, 404, 409, 422, 423 or 500.

List endpoints accept `page` and `limit` and return `{ items, total, page, limit, pages }`.

| Area | Method and path | Notes |
|---|---|---|
| Health | `GET /health` | status, database, uptime, request counts, average response time |
| Auth | `POST /auth/register` | multipart or JSON: name, username, email, password, consent, optional `avatar` file |
| | `POST /auth/login` | `login` (username or email), `password` -> `{ token, user }` |
| | `GET /auth/me` | current user |
| Users | `PUT /users/me` | profile fields, optional `avatar`, `removeAvatar` |
| | `PUT /users/me/password` | `currentPassword`, `newPassword` -> new token |
| | `PUT /users/me/settings` | `preferences` (units, theme, targets, notifications) and `privacy` |
| | `GET /users/me/export` | full JSON copy of the user's data |
| | `DELETE /users/me` | body `{ password }`; deletes the account and all data |
| | `GET /users?q=&following=` | search members |
| | `GET /users/:id` | public profile (respects privacy) |
| | `POST` / `DELETE /users/:id/follow` | follow, unfollow (notifies the target) |
| Workouts | `GET /workouts?q=&category=&tag=&status=&from=&to=&sort=` | |
| | `POST /workouts`, `GET/PUT/DELETE /workouts/:id` | exercises: name, sets, reps, weight (kg), notes |
| | `PATCH /workouts/:id/complete` | toggles completed; notifies; updates workout goals |
| | `GET /workouts/meta/tags` | the user's tags |
| Nutrition | `GET /nutrition?q=&mealType=&from=&to=` | |
| | `GET /nutrition/daily?date=` | totals and meals for one day |
| | `POST /nutrition`, `GET/PUT/DELETE /nutrition/:id` | `mealType`, `date`, `items[]` (name, quantity, unit, calories, protein, carbs, fat) |
| Progress | `GET /progress`, `POST /progress`, `GET/PUT/DELETE /progress/:id` | weightKg, bodyFat, measurements (cm), metrics[] |
| | `GET /progress/series` | chart-ready weight, measurement and metric series |
| Goals | `GET /goals`, `POST /goals`, `PUT/DELETE /goals/:id` | types: weight, workouts, custom |
| | `PATCH /goals/:id/progress` | `{ current }` for custom goals |
| Dashboard | `GET /dashboard` | stats, weekly activity, next workout, recents, goals |
| Analytics | `GET /analytics/workouts?range=` | frequency, lifting, categories, exercise history |
| | `GET /analytics/nutrition?range=` | daily series, macros, meal mix, top foods |
| Search | `GET /search?q=&type=&category=&mealType=&from=&to=&sort=` | workouts, nutrition, users |
| Reports | `GET /reports/:type?format=pdf\|csv&from=&to=` | type: workouts, nutrition, progress |
| Notifications | `GET /notifications?type=&unread=`, `GET /notifications/unread-count` | |
| | `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications[/:id]` | |
| Reminders | `GET/POST /reminders`, `PUT/DELETE /reminders/:id`, `PATCH /reminders/:id/toggle` | `time` HH:mm, `days` 0-6, `tzOffset` |
| Forum | `GET/POST /forum`, `GET/DELETE /forum/:id` | filters `q`, `category`, `mine` |
| | `POST /forum/:id/replies`, `DELETE /forum/:id/replies/:replyId`, `POST /forum/:id/like` | reply notifies the author |
| Support | `GET/POST /support`, `GET /support/:id`, `POST /support/:id/responses`, `PATCH /support/:id/close` | |
| | `GET /support/inbox` | admin only |
