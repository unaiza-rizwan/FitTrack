const router = require('express').Router();
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');
const { rangeFrom, dayStr, weekStart, addDays } = require('../utils/dates');
const { escapeRegex } = require('../utils/query');

router.use(protect);

const r1 = (n) => Math.round(n * 10) / 10;

/** Workout analytics: frequency, lifting progress, exercise history, category mix */
router.get(
  '/workouts',
  asyncHandler(async (req, res) => {
    const { from, to, fromDate, toDate } = rangeFrom(req, 90);
    const workouts = await Workout.find({ user: req.user._id, status: 'completed', date: { $gte: fromDate, $lte: toDate } }).sort('date');

    // frequency per week (all weeks in range, including empty ones)
    const weeks = {};
    for (let d = weekStart(from); d <= to; d = addDays(d, 7)) weeks[d] = { week: d, workouts: 0, minutes: 0, volume: 0 };
    const categories = {};
    const byExercise = {};
    workouts.forEach((w) => {
      const wk = weekStart(dayStr(w.date));
      if (weeks[wk]) {
        weeks[wk].workouts += 1;
        weeks[wk].minutes += w.durationMin || 0;
        weeks[wk].volume += w.totalVolume;
      }
      categories[w.category] = (categories[w.category] || 0) + 1;
      w.exercises.forEach((e) => {
        const key = e.name.trim().toLowerCase();
        const row = (byExercise[key] = byExercise[key] || { name: e.name.trim(), sessions: 0, maxWeight: 0, history: [] });
        row.sessions += 1;
        row.maxWeight = Math.max(row.maxWeight, e.weight || 0);
        row.history.push({ date: dayStr(w.date), sets: e.sets, reps: e.reps, weight: e.weight, workout: w.name });
      });
    });

    const exercises = Object.values(byExercise).sort((a, b) => b.sessions - a.sessions);
    // per-exercise best weight per day, for the lifting progress chart
    const lifting = exercises
      .filter((e) => e.maxWeight > 0)
      .slice(0, 6)
      .map((e) => {
        const perDay = {};
        e.history.forEach((h) => { perDay[h.date] = Math.max(perDay[h.date] || 0, h.weight || 0); });
        return { name: e.name, maxWeight: e.maxWeight, points: Object.entries(perDay).map(([date, weight]) => ({ date, weight })) };
      });

    res.json({
      success: true,
      range: { from, to },
      totals: {
        workouts: workouts.length,
        minutes: workouts.reduce((s, w) => s + (w.durationMin || 0), 0),
        volume: Math.round(workouts.reduce((s, w) => s + w.totalVolume, 0)),
        avgPerWeek: r1(workouts.length / Math.max(1, Object.keys(weeks).length)),
      },
      frequency: Object.values(weeks).map((w) => ({ ...w, volume: Math.round(w.volume) })),
      categories: Object.entries(categories).map(([name, value]) => ({ name, value })),
      lifting,
      exercises: exercises.map((e) => ({ name: e.name, sessions: e.sessions, maxWeight: e.maxWeight, history: e.history.slice(-15).reverse() })),
    });
  })
);

/** Nutrition analytics: calorie trend, macro split, meal mix, top foods */
router.get(
  '/nutrition',
  asyncHandler(async (req, res) => {
    const { from, to, fromDate, toDate } = rangeFrom(req, 14);
    const meals = await Meal.find({ user: req.user._id, date: { $gte: fromDate, $lte: toDate } }).sort('date');

    const daily = {};
    for (let d = from; d <= to; d = addDays(d, 1)) daily[d] = { date: d, calories: 0, protein: 0, carbs: 0, fat: 0 };
    const mealTypes = {};
    const foods = {};
    meals.forEach((m) => {
      const d = daily[dayStr(m.date)];
      if (d) { d.calories += m.calories; d.protein += m.protein; d.carbs += m.carbs; d.fat += m.fat; }
      mealTypes[m.mealType] = (mealTypes[m.mealType] || 0) + m.calories;
      m.items.forEach((i) => {
        const k = i.name.trim().toLowerCase();
        const f = (foods[k] = foods[k] || { name: i.name.trim(), count: 0, calories: 0 });
        f.count += 1;
        f.calories += i.calories || 0;
      });
    });

    const days = Object.values(daily).map((d) => ({ ...d, calories: Math.round(d.calories), protein: r1(d.protein), carbs: r1(d.carbs), fat: r1(d.fat) }));
    const logged = days.filter((d) => d.calories > 0);
    const sum = (k) => logged.reduce((s, d) => s + d[k], 0);
    const kcalFromMacros = { protein: sum('protein') * 4, carbs: sum('carbs') * 4, fat: sum('fat') * 9 };
    const totalKcal = kcalFromMacros.protein + kcalFromMacros.carbs + kcalFromMacros.fat || 1;

    res.json({
      success: true,
      range: { from, to },
      target: req.user.preferences.dailyCalorieTarget,
      averages: {
        calories: logged.length ? Math.round(sum('calories') / logged.length) : 0,
        protein: logged.length ? r1(sum('protein') / logged.length) : 0,
        carbs: logged.length ? r1(sum('carbs') / logged.length) : 0,
        fat: logged.length ? r1(sum('fat') / logged.length) : 0,
        daysLogged: logged.length,
      },
      daily: days,
      macros: [
        { name: 'Protein', grams: r1(sum('protein')), percent: Math.round((kcalFromMacros.protein / totalKcal) * 100) },
        { name: 'Carbs', grams: r1(sum('carbs')), percent: Math.round((kcalFromMacros.carbs / totalKcal) * 100) },
        { name: 'Fat', grams: r1(sum('fat')), percent: Math.round((kcalFromMacros.fat / totalKcal) * 100) },
      ],
      mealTypes: Object.entries(mealTypes).map(([name, value]) => ({ name, value: Math.round(value) })),
      topFoods: Object.values(foods).sort((a, b) => b.count - a.count).slice(0, 8),
    });
  })
);

module.exports = router;
