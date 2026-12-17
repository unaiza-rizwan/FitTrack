/** Health maths for the beginner guide. All inputs metric: kg, cm, years. */
export const ACTIVITY = [
  { key: 'sedentary', label: 'Mostly sitting (desk job, little exercise)', factor: 1.2 },
  { key: 'light', label: 'Light (exercise 1 to 3 days a week)', factor: 1.375 },
  { key: 'moderate', label: 'Moderate (exercise 3 to 5 days a week)', factor: 1.55 },
  { key: 'active', label: 'Very active (hard exercise 6 to 7 days)', factor: 1.725 },
];
export const GOALS = [
  { key: 'lose', label: 'Lose weight', delta: -400 },
  { key: 'maintain', label: 'Stay the same', delta: 0 },
  { key: 'gain', label: 'Gain muscle or weight', delta: 300 },
];

/** Mifflin-St Jeor */
export function bmr({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'female' ? base - 161 : base + 5);
}

export function bmi(weightKg, heightCm) {
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}
export function bmiLabel(v) {
  if (v < 18.5) return 'Underweight';
  if (v < 25) return 'Healthy range';
  if (v < 30) return 'Overweight';
  return 'Obese range';
}

export function plan({ sex, weightKg, heightCm, age, activity = 'light', goal = 'maintain' }) {
  const b = bmr({ sex, weightKg, heightCm, age });
  const factor = ACTIVITY.find((a) => a.key === activity)?.factor || 1.375;
  const tdee = Math.round(b * factor);
  const delta = GOALS.find((g) => g.key === goal)?.delta || 0;
  // never recommend an unsafe floor
  const floor = sex === 'female' ? 1200 : 1500;
  const calories = Math.max(floor, tdee + delta);
  const proteinPerKg = goal === 'gain' ? 1.8 : goal === 'lose' ? 1.6 : 1.4;
  const protein = Math.round(weightKg * proteinPerKg);
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const water = Math.round((weightKg * 33) / 100) / 10; // litres
  return { bmr: b, tdee, calories, protein, carbs, fat, water, bmi: bmi(weightKg, heightCm) };
}

/** Per-meal calorie aims for the day */
export const MEAL_SPLIT = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 };
export const mealAim = (calories, type) => Math.round((calories || 0) * (MEAL_SPLIT[type] || 0));
