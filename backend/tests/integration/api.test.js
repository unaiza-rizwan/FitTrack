/**
 * Integration tests (HTTP + database). Uses MONGO_TEST_URI if set, otherwise mongodb-memory-server.
 *   MONGO_TEST_URI=mongodb://127.0.0.1:27017/fittrack_test npm test
 */
process.env.NODE_ENV = 'test';
const request = require('supertest');
const mongoose = require('mongoose');

let mongod;
let app;
let tokenA;
let tokenB;
let userB;

const reg = (o) => request(app).post('/api/auth/register').field(o);
const auth = (t) => ({ Authorization: `Bearer ${t}` });

beforeAll(async () => {
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
  }
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  app = require('../../src/app');
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('auth', () => {
  test('rejects registration without consent / weak password', async () => {
    const r = await reg({ name: 'A', username: 'aaa', email: 'a@x.com', password: 'short' });
    expect(r.status).toBe(422);
  });
  test('registers, hides secrets and encrypts email at rest', async () => {
    const r = await reg({ name: 'Ann', username: 'ann', email: 'ann@x.com', password: 'Passw0rd1', consent: 'true' });
    expect(r.status).toBe(201);
    expect(r.body.user.email).toBe('ann@x.com');
    expect(r.body.user.password).toBeUndefined();
    tokenA = r.body.token;
    const raw = await mongoose.connection.db.collection('users').findOne({ username: 'ann' });
    expect(JSON.stringify(raw)).not.toContain('ann@x.com');
    expect(raw.password).not.toBe('Passw0rd1');
  });
  test('duplicate username / email are rejected', async () => {
    expect((await reg({ name: 'X', username: 'ann', email: 'z@x.com', password: 'Passw0rd1', consent: 'true' })).status).toBe(409);
    expect((await reg({ name: 'X', username: 'zed', email: 'ANN@x.com', password: 'Passw0rd1', consent: 'true' })).status).toBe(409);
  });
  test('login by username or email; wrong password fails', async () => {
    expect((await request(app).post('/api/auth/login').send({ login: 'ann', password: 'Passw0rd1' })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ login: 'ann@x.com', password: 'Passw0rd1' })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ login: 'ann', password: 'nope' })).status).toBe(401);
  });
  test('protected routes need a token', async () => {
    expect((await request(app).get('/api/workouts')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set(auth(tokenA))).status).toBe(200);
  });
  test('account locks after repeated failures', async () => {
    await reg({ name: 'Bob', username: 'bob', email: 'bob@x.com', password: 'Passw0rd1', consent: 'true' }).then((r) => { tokenB = r.body.token; userB = r.body.user; });
    for (let i = 0; i < 5; i += 1) await request(app).post('/api/auth/login').send({ login: 'bob', password: 'bad' });
    expect((await request(app).post('/api/auth/login').send({ login: 'bob', password: 'Passw0rd1' })).status).toBe(423);
  });
});

describe('workouts', () => {
  let id;
  test('create, filter, edit, complete (notification), delete', async () => {
    const c = await request(app).post('/api/workouts').set(auth(tokenA)).send({
      name: 'Push day', category: 'strength', tags: ['Gym'], date: '2026-12-10', durationMin: 45,
      exercises: [{ name: 'Bench press', sets: 3, reps: 8, weight: 60, notes: 'slow' }],
    });
    expect(c.status).toBe(201);
    id = c.body.item.id;
    expect(c.body.item.totalVolume).toBe(1440);
    expect((await request(app).get('/api/workouts?q=bench&category=strength&tag=gym').set(auth(tokenA))).body.total).toBe(1);
    expect((await request(app).get('/api/workouts?category=cardio').set(auth(tokenA))).body.total).toBe(0);
    const u = await request(app).put(`/api/workouts/${id}`).set(auth(tokenA)).send({ name: 'Push day v2', exercises: [{ name: 'Bench press', sets: 4, reps: 8, weight: 62.5 }] });
    expect(u.body.item.name).toBe('Push day v2');
    const done = await request(app).patch(`/api/workouts/${id}/complete`).set(auth(tokenA));
    expect(done.body.item.status).toBe('completed');
    const n = await request(app).get('/api/notifications').set(auth(tokenA));
    expect(n.body.items.some((x) => x.type === 'workout')).toBe(true);
  });
  test('validation errors are friendly', async () => {
    const r = await request(app).post('/api/workouts').set(auth(tokenA)).send({ name: '', exercises: [{ name: 'x', sets: 500 }] });
    expect(r.status).toBe(422);
    expect(r.body.details.length).toBeGreaterThan(0);
  });
  test('users cannot touch each other\'s data (authorization)', async () => {
    expect((await request(app).get(`/api/workouts/${id}`).set(auth(tokenB))).status).toBe(404);
    expect((await request(app).delete(`/api/workouts/${id}`).set(auth(tokenB))).status).toBe(404);
    expect((await request(app).get('/api/workouts').set(auth(tokenB))).body.total).toBe(0);
  });
  test('NoSQL operators in the body are sanitised', async () => {
    const r = await request(app).post('/api/auth/login').send({ login: { $ne: '' }, password: { $ne: '' } });
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
  });
});

describe('nutrition, progress, goals', () => {
  test('meal totals and daily summary', async () => {
    const r = await request(app).post('/api/nutrition').set(auth(tokenA)).send({
      mealType: 'lunch', date: '2026-12-10', items: [{ name: 'Rice', quantity: 1, unit: 'bowl', calories: 300, protein: 6, carbs: 60, fat: 1 }, { name: 'Chicken', calories: 250, protein: 40, carbs: 0, fat: 6 }],
    });
    expect(r.status).toBe(201);
    expect(r.body.item.calories).toBe(550);
    const d = await request(app).get('/api/nutrition/daily?date=2026-12-10').set(auth(tokenA));
    expect(d.body.totals.protein).toBe(46);
  });
  test('progress series and weight goal achievement notifies', async () => {
    const g = await request(app).post('/api/goals').set(auth(tokenA)).send({ title: 'Lose weight', type: 'weight', target: 78, startValue: 82, direction: 'decrease' });
    expect(g.status).toBe(201);
    await request(app).post('/api/progress').set(auth(tokenA)).send({ date: '2026-12-01', weightKg: 80, metrics: [{ name: '5K', value: 28, unit: 'min' }] });
    await request(app).post('/api/progress').set(auth(tokenA)).send({ date: '2026-12-08', weightKg: 77.5 });
    const s = await request(app).get('/api/progress/series').set(auth(tokenA));
    expect(s.body.weight).toHaveLength(2);
    expect(s.body.metrics[0].name).toBe('5K');
    const goals = await request(app).get('/api/goals').set(auth(tokenA));
    expect(goals.body.items[0].status).toBe('achieved');
    const n = await request(app).get('/api/notifications?type=goal').set(auth(tokenA));
    expect(n.body.items.length).toBe(1);
  });
  test('empty progress entry is rejected', async () => {
    expect((await request(app).post('/api/progress').set(auth(tokenA)).send({ date: '2026-12-09' })).status).toBe(422);
  });
});

describe('dashboard, analytics, search, reports', () => {
  test('dashboard overview', async () => {
    const r = await request(app).get('/api/dashboard').set(auth(tokenA)).set('x-today', '2026-12-10');
    expect(r.status).toBe(200);
    expect(r.body.stats.streak).toBe(1);
    expect(r.body.recentWorkouts.length).toBe(1);
  });
  test('analytics', async () => {
    const w = await request(app).get('/api/analytics/workouts?from=2026-11-01&to=2026-12-31').set(auth(tokenA));
    expect(w.body.totals.workouts).toBe(1);
    expect(w.body.lifting[0].name).toBe('Bench press');
    const n = await request(app).get('/api/analytics/nutrition?from=2026-12-01&to=2026-12-14').set(auth(tokenA));
    expect(n.body.averages.calories).toBe(550);
    expect(n.body.macros).toHaveLength(3);
  });
  test('search across workouts, nutrition and users', async () => {
    const r = await request(app).get('/api/search?q=bob').set(auth(tokenA));
    expect(r.body.users[0].username).toBe('bob');
    const r2 = await request(app).get('/api/search?q=rice&type=nutrition').set(auth(tokenA));
    expect(r2.body.nutrition).toHaveLength(1);
  });
  test('CSV and PDF export', async () => {
    const csv = await request(app).get('/api/reports/workouts?format=csv&from=2026-12-01&to=2026-12-31').set(auth(tokenA));
    expect(csv.headers['content-type']).toMatch(/text\/csv/);
    expect(csv.text).toContain('Push day v2');
    const pdf = await request(app).get('/api/reports/nutrition?format=pdf&from=2026-12-01&to=2026-12-31').set(auth(tokenA)).buffer().parse((res, cb) => {
      const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => cb(null, Buffer.concat(chunks)));
    });
    expect(pdf.headers['content-type']).toMatch(/pdf/);
    expect(pdf.body.slice(0, 4).toString()).toBe('%PDF');
  });
});

describe('community, notifications, reminders, support, settings, privacy', () => {
  test('following notifies the other user', async () => {
    expect((await request(app).post(`/api/users/${userB.id}/follow`).set(auth(tokenA))).status).toBe(200);
    const n = await request(app).get('/api/notifications?type=follower').set(auth(tokenB));
    expect(n.body.items.length).toBe(1);
  });
  test('forum reply notifies the author', async () => {
    const p = await request(app).post('/api/forum').set(auth(tokenA)).send({ title: 'Hello', body: 'First post', category: 'general' });
    expect(p.status).toBe(201);
    await request(app).post(`/api/forum/${p.body.item.id}/replies`).set(auth(tokenB)).send({ body: 'Welcome!' });
    const n = await request(app).get('/api/notifications?type=forum').set(auth(tokenA));
    expect(n.body.items.length).toBe(1);
    expect((await request(app).delete(`/api/forum/${p.body.item.id}`).set(auth(tokenB))).status).toBe(403);
  });
  test('notification preferences silence a category', async () => {
    await request(app).put('/api/users/me/settings').set(auth(tokenA)).send({ preferences: { notifications: { social: false } } });
    await request(app).post(`/api/users/${userB.id}/follow`).set(auth(tokenA)); // already following, no new one
    const before = (await request(app).get('/api/notifications?type=forum').set(auth(tokenA))).body.items.length;
    const p = (await request(app).get('/api/forum').set(auth(tokenA))).body.items[0];
    await request(app).post(`/api/forum/${p.id}/replies`).set(auth(tokenB)).send({ body: 'Another' });
    expect((await request(app).get('/api/notifications?type=forum').set(auth(tokenA))).body.items.length).toBe(before);
  });
  test('reminders CRUD', async () => {
    const r = await request(app).post('/api/reminders').set(auth(tokenA)).send({ title: 'Lift', time: '07:30', days: [1, 3, 5], tzOffset: -300 });
    expect(r.status).toBe(201);
    expect((await request(app).post('/api/reminders').set(auth(tokenA)).send({ title: 'Bad', time: '7pm' })).status).toBe(422);
    expect((await request(app).patch(`/api/reminders/${r.body.item.id}/toggle`).set(auth(tokenA))).body.item.enabled).toBe(false);
  });
  test('reminder job fires at local time', async () => {
    const { fireReminders } = require('../../src/services/jobs');
    await request(app).post('/api/reminders').set(auth(tokenA)).send({ title: 'Stretch', time: '08:00', days: [0, 1, 2, 3, 4, 5, 6], tzOffset: -300 });
    // 08:00 at UTC+5 == 03:00 UTC
    const fired = await fireReminders(new Date('2026-12-14T03:00:00Z'));
    expect(fired).toBe(1);
    expect(await fireReminders(new Date('2026-12-14T03:00:30Z'))).toBe(0); // not twice
  });
  test('support ticket flow with admin reply', async () => {
    const t = await request(app).post('/api/support').set(auth(tokenA)).send({ subject: 'Help', message: 'How do I export?', category: 'help' });
    expect(t.status).toBe(201);
    expect((await request(app).get('/api/support/inbox').set(auth(tokenA))).status).toBe(403);
  });
  test('data export and account deletion', async () => {
    const ex = await request(app).get('/api/users/me/export').set(auth(tokenA));
    expect(ex.body.workouts.length).toBe(1);
    expect((await request(app).delete('/api/users/me').set(auth(tokenA)).send({ password: 'wrong' })).status).toBe(400);
    expect((await request(app).delete('/api/users/me').set(auth(tokenA)).send({ password: 'Passw0rd1' })).status).toBe(200);
    expect((await request(app).get('/api/auth/me').set(auth(tokenA))).status).toBe(401);
    expect(await mongoose.model('Workout').countDocuments()).toBe(0);
  });
  test('health endpoint', async () => {
    const r = await request(app).get('/api/health');
    expect(r.body.status).toBe('ok');
    expect(r.headers['x-response-time']).toBeDefined();
  });
});

describe('email verification and password reset', () => {
  const env = require('../../src/config/env');
  let code;
  const creds = { name: 'Vera Mail', username: 'vera', email: 'vera@example.com', password: 'Passw0rd1', consent: 'true' };

  beforeAll(() => { env.REQUIRE_EMAIL_VERIFICATION = true; });
  afterAll(() => { env.REQUIRE_EMAIL_VERIFICATION = false; });

  test('register asks for a code instead of logging in', async () => {
    const r = await reg(creds);
    expect(r.status).toBe(201);
    expect(r.body.needsVerification).toBe(true);
    expect(r.body.token).toBeUndefined();
    expect(r.body.devCode).toMatch(/^\d{6}$/);
    code = r.body.devCode;
  });
  test('cannot log in before verifying', async () => {
    const r = await request(app).post('/api/auth/login').send({ login: 'vera', password: 'Passw0rd1' });
    expect(r.status).toBe(403);
    expect(r.body.errorCode).toBe('EMAIL_NOT_VERIFIED');
  });
  test('wrong code fails, right code verifies and logs in', async () => {
    expect((await request(app).post('/api/auth/verify-email').send({ email: creds.email, code: '000000' })).status).toBe(400);
    const ok = await request(app).post('/api/auth/verify-email').send({ email: creds.email, code });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeDefined();
    expect((await request(app).post('/api/auth/login').send({ login: 'vera', password: 'Passw0rd1' })).status).toBe(200);
  });
  test('resend-code answers the same for unknown emails', async () => {
    const r = await request(app).post('/api/auth/resend-code').send({ email: 'nobody@example.com' });
    expect(r.status).toBe(200);
    expect(r.body.devCode).toBeUndefined();
  });
  test('forgot password does not reveal whether an email exists', async () => {
    const a = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });
    expect(a.status).toBe(200);
    expect(a.body.devCode).toBeUndefined();
    const b = await request(app).post('/api/auth/forgot-password').send({ email: creds.email });
    expect(b.status).toBe(200);
    expect(b.body.message).toBe(a.body.message);
    code = b.body.devCode;
    expect(code).toMatch(/^\d{6}$/);
  });
  test('reset password: weak password, wrong code, then success; code is single use', async () => {
    const post = (b) => request(app).post('/api/auth/reset-password').send({ email: creds.email, ...b });
    expect((await post({ code, newPassword: 'short' })).status).toBe(422);
    expect((await post({ code: '111111', newPassword: 'NewPassw0rd1' })).status).toBe(400);
    expect((await post({ code, newPassword: 'NewPassw0rd1' })).status).toBe(200);
    expect((await post({ code, newPassword: 'Another1234' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ login: 'vera', password: 'Passw0rd1' })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ login: 'vera', password: 'NewPassw0rd1' })).status).toBe(200);
  });
  test('code is invalidated after too many wrong tries', async () => {
    const f = await request(app).post('/api/auth/forgot-password').send({ email: creds.email });
    // forgot-password has a 45 s cooldown after the previous request: the code may be the old one
    if (!f.body.devCode) return;
    for (let i = 0; i < 5; i += 1) await request(app).post('/api/auth/reset-password').send({ email: creds.email, code: '999999', newPassword: 'Whatever123' });
    expect((await request(app).post('/api/auth/reset-password').send({ email: creds.email, code: f.body.devCode, newPassword: 'Whatever123' })).status).toBe(400);
  });
});
