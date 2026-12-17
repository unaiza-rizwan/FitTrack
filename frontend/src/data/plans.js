import { findExercise } from './exercises.js';

/** Ready-made beginner plans. Each day lists exercise names from the library. */
export const PLANS = [
  {
    id: 'first-steps', title: 'First steps (zero experience)', level: 'Beginner', goal: 'Start moving',
    blurb: 'Gentle full-body session, no equipment. Do it 3 days a week with a rest day between.',
    days: [{ name: 'Full body starter', category: 'strength', exercises: ['Brisk walking', 'Bodyweight squat', 'Push-up', 'Glute bridge', 'Plank', "Child's pose"] }],
  },
  {
    id: 'home-fat-loss', title: 'Home fat loss', level: 'Beginner', goal: 'Lose weight',
    blurb: 'Cardio and core circuits you can do in your room. 4 days a week.',
    days: [
      { name: 'Cardio burn', category: 'hiit', exercises: ['Jumping jacks', 'High knees', 'Mountain climbers', 'Burpees', 'Plank'] },
      { name: 'Walk and tone', category: 'cardio', exercises: ['Brisk walking', 'Walking lunges', 'Glute bridge', 'Bicycle crunch'] },
    ],
  },
  {
    id: 'gym-3day', title: 'Gym 3-day split', level: 'Beginner', goal: 'Build muscle',
    blurb: 'Push, pull, legs. One day each. Rest a day between sessions.',
    days: [
      { name: 'Push day', category: 'strength', exercises: ['Dumbbell chest press', 'Overhead press', 'Lateral raise', 'Tricep pushdown'] },
      { name: 'Pull day', category: 'strength', exercises: ['Lat pulldown', 'Seated cable row', 'Bicep curl', 'Face pull'] },
      { name: 'Leg day', category: 'strength', exercises: ['Goblet squat', 'Leg press', 'Romanian deadlift', 'Calf raise'] },
    ],
  },
  {
    id: 'walk-run', title: 'Walk to jog', level: 'Beginner', goal: 'Build stamina',
    blurb: 'Build up from walking to a steady jog over a few weeks.',
    days: [{ name: 'Walk and jog', category: 'cardio', exercises: ['Brisk walking', 'Jogging', 'Hamstring stretch'] }],
  },
  {
    id: 'flex', title: 'Morning stretch and yoga', level: 'Beginner', goal: 'Stay flexible',
    blurb: 'Ten gentle minutes to wake up your body. Great every day.',
    days: [{ name: 'Morning flow', category: 'yoga', exercises: ['Cat-cow', 'Downward dog', 'Cobra pose', "Child's pose", 'Sun salutation'] }],
  },
];

/** Turn a plan day into the `exercises` array the Workouts API expects */
export function dayToExercises(day) {
  return day.exercises.map((n) => {
    const e = findExercise(n);
    if (!e) return { name: n, sets: 3, reps: 10, weight: 0 };
    if (e.unit === 'min') return { name: e.name, sets: 1, reps: 1, weight: 0 };
    return { name: e.name, sets: e.sets, reps: e.unit === 'sec' ? 1 : e.reps, weight: 0 };
  });
}
