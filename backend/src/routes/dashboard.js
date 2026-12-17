const router = require('express').Router();
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { today, parseDay, addDays, weekStart, dayStr } = require('../utils/dates');

router.use(protect);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const uid = req.user._id;
    const t = today(req);
    const ws = weekStart(t);
    const since = addDays(t, -6);

    const [recentWorkouts, recentMeals, recentProgress, goals, unread, weekDone, last7, todayMeals, nextPlanned, doneDays] = await Promise.all([
      Workout.find({ user: uid }).sort('-date -createdAt').limit(5),
      Meal.find({ user: uid }).sort('-date -createdAt').limit(5),
      Progress.find({ user: uid }).sort('-date').limit(5),
      Goal.find({ user: uid, status: 'active' }).sort('deadline').limit(4),
      Notification.countDocuments({ user: uid, read: false }),
      Workout.countDocuments({ user: uid, status: 'completed', date: { $gte: parseDay(ws), $lte: parseDay(t) } }),
      Workout.find({ user: uid, status: 'completed', date: { $gte: parseDay(since), $lte: parseDay(t) } }).select('date durationMin'),
      Meal.find({ user: uid, date: parseDay(t) }),
      Workout.findOne({ user: uid, status: 'planned', date: { $gte: parseDay(t) } }).sort('date'),
      Workout.distinct('date', { user: uid, status: 'completed' }),
    ]);

    // streak: consecutive days with a completed workout, ending today or yesterday
    const days = new Set(doneDays.map(dayStr));
    let cursor = days.has(t) ? t : addDays(t, -1);
    let streak = 0;
    while (days.has(cursor)) { streak += 1; cursor = addDays(cursor, -1); }

    const weekly = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = addDays(t, -i);
      const list = last7.filter((w) => dayStr(w.date) === d);
      weekly.push({ date: d, workouts: list.length, minutes: list.reduce((s, w) => s + (w.durationMin || 0), 0) });
    }

    const calories = todayMeals.reduce((s, m) => s + m.calories, 0);
    const withWeight = recentProgress.filter((p) => p.weightKg != null);
    const weight = withWeight.length
      ? { current: withWeight[0].weightKg, change: withWeight.length > 1 ? Math.round((withWeight[0].weightKg - withWeight[withWeight.length - 1].weightKg) * 10) / 10 : 0 }
      : null;

    res.json({
      success: true,
      stats: {
        workoutsThisWeek: weekDone,
        weeklyTarget: req.user.preferences.weeklyWorkoutTarget,
        streak,
        caloriesToday: calories,
        calorieTarget: req.user.preferences.dailyCalorieTarget,
        weight,
        unreadNotifications: unread,
      },
      weekly,
      nextWorkout: nextPlanned,
      recentWorkouts,
      recentMeals,
      recentProgress,
      goals,
    });
  })
);

module.exports = router;
