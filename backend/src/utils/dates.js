/** Dates are stored as UTC midnight of the user's local calendar day. */
const DAY = 24 * 60 * 60 * 1000;

const dayStr = (d) => new Date(d).toISOString().slice(0, 10);
const parseDay = (s) => new Date(`${s}T00:00:00.000Z`);
const isDay = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
  const d = parseDay(s);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; // rejects 2026-02-30
};

/** "Today" as seen by the client (x-today header) with a UTC fallback */
function today(req) {
  const h = req && req.headers && req.headers['x-today'];
  return isDay(h) ? h : dayStr(new Date());
}

function addDays(s, n) {
  return dayStr(new Date(parseDay(s).getTime() + n * DAY));
}

/** Monday based week start */
function weekStart(s) {
  const d = parseDay(s);
  const diff = (d.getUTCDay() + 6) % 7;
  return addDays(s, -diff);
}

function rangeFrom(req, defaultDays = 30) {
  const to = isDay(req.query.to) ? req.query.to : today(req);
  const from = isDay(req.query.from) ? req.query.from : addDays(to, -(Number(req.query.range) || defaultDays) + 1);
  return { from, to, fromDate: parseDay(from), toDate: parseDay(to) };
}

module.exports = { DAY, dayStr, parseDay, isDay, today, addDays, weekStart, rangeFrom };
