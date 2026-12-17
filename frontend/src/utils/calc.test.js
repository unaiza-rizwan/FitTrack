import { describe, it, expect } from 'vitest';
import { bmr, bmi, bmiLabel, plan, mealAim } from './calc.js';

describe('calc', () => {
  it('bmr male/female (Mifflin-St Jeor)', () => {
    expect(bmr({ sex: 'male', weightKg: 70, heightCm: 175, age: 30 })).toBe(1649);
    expect(bmr({ sex: 'female', weightKg: 60, heightCm: 165, age: 28 })).toBe(1330);
  });
  it('bmi and label', () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmiLabel(22.9)).toBe('Healthy range');
    expect(bmiLabel(31)).toBe('Obese range');
  });
  it('plan applies goal and a safe floor', () => {
    const maintain = plan({ sex: 'male', weightKg: 70, heightCm: 175, age: 30, activity: 'moderate', goal: 'maintain' });
    const lose = plan({ sex: 'male', weightKg: 70, heightCm: 175, age: 30, activity: 'moderate', goal: 'lose' });
    expect(lose.calories).toBe(maintain.calories - 400);
    const tiny = plan({ sex: 'female', weightKg: 40, heightCm: 150, age: 60, activity: 'sedentary', goal: 'lose' });
    expect(tiny.calories).toBeGreaterThanOrEqual(1200);
  });
  it('meal aims add up to about the total', () => {
    const t = ['breakfast', 'lunch', 'dinner', 'snack'].reduce((s, m) => s + mealAim(2000, m), 0);
    expect(t).toBe(2000);
  });
});
