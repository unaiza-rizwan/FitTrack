/** Demo data: `npm run seed`. Creates a demo athlete with ~8 weeks of history, a few community users and an admin. */
const mongoose = require('mongoose');
const env = require('../config/env');
const User = require('../models/User');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const Progress = require('../models/Progress');
const Goal = require('../models/Goal');
const Post = require('../models/Post');
const Reminder = require('../models/Reminder');
const Notification = require('../models/Notification');
const Ticket = require('../models/Ticket');
const { dayStr, parseDay, addDays } = require('../utils/dates');

const PASSWORD = 'Demo1234';
const rnd = (a, b) => Math.round(a + Math.random() * (b - a));

async function run() {
  await mongoose.connect(env.MONGO_URI);
  const emails = ['demo@fittrack.app', 'maya@fittrack.app', 'omar@fittrack.app', 'sara@fittrack.app', 'admin@fittrack.app'];
  const old = await User.find({ emailHash: { $in: emails.map(User.hashEmail) } });
  const ids = old.map((u) => u._id);
  await Promise.all([Workout, Meal, Progress, Goal, Post, Reminder, Notification, Ticket].map((M) => M.deleteMany({ user: { $in: ids } })));
  await User.deleteMany({ _id: { $in: ids } });

  const mk = (o) => new User({ password: PASSWORD, consent: { accepted: true, acceptedAt: new Date() }, ...o }).save();
  const demo = await mk({ username: 'demo', name: 'Alex Carter', email: 'demo@fittrack.app', bio: 'Training for my first half marathon.', heightCm: 178, weightKg: 78, fitnessLevel: 'intermediate', gender: 'male', privacy: { profileVisibility: 'public', shareWorkouts: true, shareProgress: false } });
  const maya = await mk({ username: 'maya.lifts', name: 'Maya Brooks', email: 'maya@fittrack.app', bio: 'Powerlifting and early mornings.', fitnessLevel: 'advanced', privacy: { profileVisibility: 'public', shareWorkouts: true } });
  const omar = await mk({ username: 'omar_runs', name: 'Omar Siddiqui', email: 'omar@fittrack.app', bio: 'Trail runner. Coffee first.', fitnessLevel: 'intermediate' });
  const sara = await mk({ username: 'sara.yoga', name: 'Sara Khan', email: 'sara@fittrack.app', bio: 'Yoga and mobility.', privacy: { profileVisibility: 'private' } });
  await mk({ username: 'admin', name: 'FitTrack Support', email: 'admin@fittrack.app', role: 'admin' });

  const today = dayStr(new Date());
  const plans = [
    { name: 'Upper body strength', category: 'strength', tags: ['push', 'gym'], ex: [['Bench press', 4, 8, 60], ['Overhead press', 3, 10, 35], ['Barbell row', 4, 8, 55], ['Tricep dips', 3, 12, 0]] },
    { name: 'Easy run', category: 'cardio', tags: ['run', 'outdoor'], ex: [['Easy run 5 km', 1, 1, 0]] },
    { name: 'Lower body strength', category: 'strength', tags: ['legs', 'gym'], ex: [['Back squat', 4, 6, 80], ['Romanian deadlift', 3, 8, 70], ['Walking lunges', 3, 12, 20]] },
    { name: 'Morning flow', category: 'yoga', tags: ['mobility'], ex: [['Sun salutations', 5, 1, 0], ['Pigeon pose', 2, 1, 0]] },
    { name: 'Interval session', category: 'hiit', tags: ['conditioning'], ex: [['Burpees', 5, 12, 0], ['Kettlebell swings', 5, 15, 16]] },
  ];
  const workouts = [];
  for (let i = 56; i >= 0; i -= 1) {
    if (i % 7 === 6 || i % 7 === 3) continue; // rest days
    const p = plans[(56 - i) % plans.length];
    const prog = 1 + (56 - i) * 0.006; // gradual strength gains
    workouts.push({
      user: demo._id, name: p.name, category: p.category, tags: p.tags, date: parseDay(addDays(today, -i)), durationMin: rnd(30, 70), caloriesBurned: rnd(220, 560),
      exercises: p.ex.map(([name, sets, reps, w]) => ({ name, sets, reps, weight: Math.round(w * prog * 2) / 2 })),
      status: i === 0 ? 'planned' : 'completed', completedAt: i === 0 ? undefined : parseDay(addDays(today, -i)),
    });
  }
  workouts.push({ user: demo._id, name: 'Pull day', category: 'strength', tags: ['pull', 'gym'], date: parseDay(addDays(today, 1)), durationMin: 55, exercises: [{ name: 'Deadlift', sets: 4, reps: 5, weight: 100 }, { name: 'Pull-ups', sets: 4, reps: 8, weight: 0 }], status: 'planned' });
  await Workout.insertMany(workouts);

  const foods = {
    breakfast: [['Oatmeal with banana', 1, 'bowl', 320, 11, 58, 6], ['Greek yogurt', 200, 'g', 130, 20, 8, 2]],
    lunch: [['Chicken rice bowl', 1, 'bowl', 620, 42, 70, 16], ['Mixed salad', 1, 'plate', 120, 3, 12, 7]],
    dinner: [['Salmon with potatoes', 1, 'plate', 640, 38, 48, 28], ['Steamed broccoli', 150, 'g', 50, 4, 9, 1]],
    snack: [['Almonds', 30, 'g', 175, 6, 6, 15], ['Protein shake', 1, 'scoop', 130, 25, 4, 2]],
  };
  const meals = [];
  for (let i = 20; i >= 0; i -= 1) {
    Object.entries(foods).forEach(([mealType, list]) => {
      if (mealType === 'snack' && i % 2) return;
      meals.push({ user: demo._id, date: parseDay(addDays(today, -i)), mealType, items: list.map(([name, quantity, unit, calories, protein, carbs, fat]) => ({ name, quantity, unit, calories: calories + rnd(-20, 20), protein, carbs, fat })) });
    });
  }
  await Meal.create(meals);

  const prog = [];
  for (let w = 8; w >= 0; w -= 1) {
    prog.push({ user: demo._id, date: parseDay(addDays(today, -w * 7)), weightKg: Math.round((84 - (8 - w) * 0.75 + rnd(-3, 3) / 10) * 10) / 10, bodyFat: Math.round((22 - (8 - w) * 0.35) * 10) / 10,
      measurements: { chest: 101 - (8 - w) * 0.1, waist: 92 - (8 - w) * 0.6, hips: 100 - (8 - w) * 0.3, arms: 35 + (8 - w) * 0.1, thighs: 58 },
      metrics: [{ name: '5K run time', value: Math.round((29.5 - (8 - w) * 0.45) * 10) / 10, unit: 'min' }] });
  }
  await Progress.create(prog);

  await Goal.create([
    { user: demo._id, title: 'Reach 78 kg', type: 'weight', direction: 'decrease', startValue: 84, current: 78, target: 75, unit: 'kg', deadline: parseDay(addDays(today, 60)) },
    { user: demo._id, title: '40 workouts this quarter', type: 'workouts', startValue: 0, current: 38, target: 40, unit: 'workouts', deadline: parseDay(addDays(today, 30)) },
    { user: demo._id, title: 'Run 5K under 25 min', type: 'custom', direction: 'decrease', startValue: 29.5, current: 26, target: 25, unit: 'min', deadline: parseDay(addDays(today, 90)) },
  ]);
  await Reminder.create([
    { user: demo._id, title: 'Morning workout', type: 'workout', time: '07:00', days: [1, 2, 3, 5, 6] },
    { user: demo._id, title: 'Log lunch', type: 'meal', time: '13:00' },
  ]);

  await User.updateOne({ _id: demo._id }, { $addToSet: { following: [maya._id, omar._id], followers: [maya._id] } });
  await User.updateOne({ _id: maya._id }, { $addToSet: { followers: demo._id, following: demo._id } });
  await User.updateOne({ _id: omar._id }, { $addToSet: { followers: demo._id } });

  const post = await Post.create({ user: maya._id, title: 'How do you plan deload weeks?', body: 'I am on week 6 of a strength block and my bar speed is dropping. Do you cut volume or intensity for a deload?', category: 'workouts',
    replies: [{ user: omar._id, body: 'I cut volume by about half and keep the weights the same.' }] });
  await Post.create({ user: omar._id, title: 'Weekend long run route ideas', body: 'Looking for 15 km loops that are mostly flat. What do you run?', category: 'general' });
  await Post.create({ user: demo._id, title: 'Meal prep that actually lasts', body: 'Chicken rice bowls hold up for 4 days. What else keeps well?', category: 'nutrition', replies: [{ user: maya._id, body: 'Overnight oats and roasted vegetables.' }] });

  await Notification.create([
    { user: demo._id, type: 'follower', title: 'New follower', message: 'Maya Brooks (@maya.lifts) started following you.', link: `/community/users/${maya.id}` },
    { user: demo._id, type: 'forum', title: 'New reply to your post', message: 'Maya Brooks replied to "Meal prep that actually lasts".', link: '/community' },
    { user: demo._id, type: 'goal', title: 'Goal achieved', message: 'You reached "Log 20 days of meals". Great work!', link: '/goals' },
    { user: demo._id, type: 'workout', title: 'Workout completed', message: 'Lower body strength is done (58 min). Nice work!', link: '/workouts' },
  ]);

  console.log(`Seed finished.\n  demo user : demo@fittrack.app / ${PASSWORD}\n  admin     : admin@fittrack.app / ${PASSWORD}\n  post id   : ${post.id}`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
