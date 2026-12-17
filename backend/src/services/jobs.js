const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const { notify } = require('./notify');
const { backup } = require('../scripts/backup');
const logger = require('../utils/logger');

/** Fire reminders whose local time (per stored timezone offset) is "now". */
async function fireReminders(now = new Date()) {
  const offsets = await Reminder.distinct('tzOffset', { enabled: true });
  let fired = 0;
  for (const offset of offsets) {
    const local = new Date(now.getTime() - offset * 60000); // getTimezoneOffset() is UTC - local
    const hhmm = local.toISOString().slice(11, 16);
    const dayKey = local.toISOString().slice(0, 10);
    const dow = local.getUTCDay();
    const due = await Reminder.find({ enabled: true, tzOffset: offset, time: hhmm, days: dow, lastFiredKey: { $ne: `${dayKey} ${hhmm}` } });
    for (const r of due) {
      r.lastFiredKey = `${dayKey} ${hhmm}`;
      await r.save();
      await notify(r.user, { type: 'reminder', title: r.title, message: `Reminder for ${hhmm}`, link: r.type === 'meal' ? '/nutrition' : r.type === 'goal' ? '/goals' : '/workouts' });
      fired += 1;
    }
  }
  return fired;
}

function startJobs() {
  cron.schedule('* * * * *', () => fireReminders().catch((e) => logger.error('reminder job failed', { error: e.message })));
  cron.schedule('0 2 * * *', () => backup().catch((e) => logger.error('backup job failed', { error: e.message })));
  logger.info('Background jobs started (reminders every minute, backup daily at 02:00)');
}

module.exports = { startJobs, fireReminders };
