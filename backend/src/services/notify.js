const Notification = require('../models/Notification');
const User = require('../models/User');
const Goal = require('../models/Goal');
const Workout = require('../models/Workout');

const PREF_KEY = {
  workout: 'workouts',
  goal: 'goals',
  follower: 'social',
  forum: 'social',
  reminder: 'reminders',
  support: 'system',
  system: 'system',
};

/** Create an in-app notification, respecting the user's notification preferences. */
async function notify(userId, { type, title, message = '', link = '' }) {
  const user = await User.findById(userId).select('preferences.notifications');
  if (!user) return null;
  const prefs = user.preferences?.notifications || {};
  if (prefs.enabled === false) return null;
  if (prefs[PREF_KEY[type]] === false) return null;
  return Notification.create({ user: userId, type, title, message, link });
}

/** Mark goals reached (and notify) after `current` was changed. */
async function checkGoal(goal) {
  if (goal.status === 'active' && goal.isReached()) {
    goal.status = 'achieved';
    goal.achievedAt = new Date();
    await goal.save();
    await notify(goal.user, {
      type: 'goal',
      title: 'Goal achieved',
      message: `You reached "${goal.title}". Great work!`,
      link: '/goals',
    });
    return true;
  }
  return false;
}

/** Update weight goals from a newly logged weight. */
async function syncWeightGoals(userId, weightKg) {
  if (weightKg == null) return;
  const goals = await Goal.find({ user: userId, type: 'weight', status: 'active' });
  for (const g of goals) {
    g.current = weightKg;
    await g.save();
    await checkGoal(g);
  }
}

/** Recount completed workouts for workout goals created since their start. */
async function syncWorkoutGoals(userId) {
  const goals = await Goal.find({ user: userId, type: 'workouts', status: 'active' });
  for (const g of goals) {
    const count = await Workout.countDocuments({ user: userId, status: 'completed', completedAt: { $gte: g.createdAt } });
    g.current = count;
    await g.save();
    await checkGoal(g);
  }
}

module.exports = { notify, checkGoal, syncWeightGoals, syncWorkoutGoals };
