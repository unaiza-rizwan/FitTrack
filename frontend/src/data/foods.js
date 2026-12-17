/**
 * Starter food database. Values are typical averages per serving (they vary by recipe and brand),
 * good enough for everyday tracking. Columns: name, emoji, category, serving, calories, protein g, carbs g, fat g.
 */
const RAW = [
  // Breads and grains
  ['Roti / chapati', '🫓', 'Breads and grains', '1 medium roti (40 g)', 120, 3.5, 22, 2],
  ['Paratha (plain)', '🫓', 'Breads and grains', '1 paratha (80 g)', 260, 5, 34, 11],
  ['Naan', '🫓', 'Breads and grains', '1 naan (90 g)', 260, 8, 45, 5],
  ['Bread slice (white)', '🍞', 'Breads and grains', '1 slice', 80, 2.5, 15, 1],
  ['Bread slice (brown)', '🍞', 'Breads and grains', '1 slice', 75, 3, 13, 1],
  ['Oats (cooked)', '🥣', 'Breads and grains', '1 bowl (240 g)', 160, 6, 28, 3],
  ['Pasta (cooked)', '🍝', 'Breads and grains', '1 cup (140 g)', 220, 8, 43, 1.3],
  // Rice
  ['White rice (cooked)', '🍚', 'Rice dishes', '1 cup (160 g)', 205, 4, 45, 0.4],
  ['Brown rice (cooked)', '🍚', 'Rice dishes', '1 cup (160 g)', 215, 5, 45, 1.8],
  ['Chicken biryani', '🍛', 'Rice dishes', '1 plate (300 g)', 490, 24, 58, 16],
  ['Vegetable pulao', '🍛', 'Rice dishes', '1 plate (250 g)', 400, 9, 55, 15],
  // Protein
  ['Egg (boiled)', '🥚', 'Meat, fish and eggs', '1 egg', 78, 6, 0.6, 5],
  ['Egg (fried)', '🍳', 'Meat, fish and eggs', '1 egg', 90, 6, 0.4, 7],
  ['Omelette (2 eggs)', '🍳', 'Meat, fish and eggs', '1 omelette', 190, 13, 1, 15],
  ['Chicken breast (grilled)', '🍗', 'Meat, fish and eggs', '100 g', 165, 31, 0, 3.6],
  ['Beef (lean, cooked)', '🥩', 'Meat, fish and eggs', '100 g', 250, 26, 0, 15],
  ['Fish (grilled)', '🐟', 'Meat, fish and eggs', '100 g', 140, 24, 0, 5],
  ['Tuna (canned, drained)', '🐟', 'Meat, fish and eggs', '1 small can (100 g)', 110, 25, 0, 1],
  ['Prawns / shrimp', '🍤', 'Meat, fish and eggs', '100 g', 100, 20, 0.2, 1.7],
  ['Tofu', '🧈', 'Meat, fish and eggs', '100 g', 76, 8, 2, 4.8],
  // Dairy
  ['Milk (full fat)', '🥛', 'Dairy', '1 glass (240 ml)', 150, 8, 12, 8],
  ['Milk (low fat)', '🥛', 'Dairy', '1 glass (240 ml)', 100, 8, 12, 2.4],
  ['Yogurt / dahi (plain)', '🥣', 'Dairy', '1 cup (200 g)', 120, 7, 9, 6],
  ['Greek yogurt', '🥣', 'Dairy', '1 cup (200 g)', 130, 20, 8, 2],
  ['Paneer', '🧀', 'Dairy', '100 g', 265, 18, 1.2, 20],
  ['Cheese slice', '🧀', 'Dairy', '1 slice', 70, 4, 0.5, 5.5],
  ['Lassi (sweet)', '🥛', 'Dairy', '1 glass (250 ml)', 220, 7, 36, 5],
  ['Butter', '🧈', 'Dairy', '1 teaspoon (5 g)', 36, 0, 0, 4],
  ['Desi ghee', '🧈', 'Dairy', '1 teaspoon (5 g)', 45, 0, 0, 5],
  // Pulses and curries
  ['Daal (masoor / moong)', '🍲', 'Pulses and vegetables', '1 bowl (200 g)', 230, 13, 30, 6],
  ['Chana masala', '🍲', 'Pulses and vegetables', '1 bowl (200 g)', 280, 13, 38, 8],
  ['Chickpeas (boiled)', '🫘', 'Pulses and vegetables', '1 cup (160 g)', 270, 15, 45, 4],
  ['Rajma (kidney beans)', '🫘', 'Pulses and vegetables', '1 bowl (200 g)', 260, 14, 40, 4],
  ['Mixed vegetable curry', '🥘', 'Pulses and vegetables', '1 bowl (200 g)', 150, 4, 16, 8],
  ['Aloo sabzi (potato curry)', '🥔', 'Pulses and vegetables', '1 bowl (200 g)', 220, 4, 30, 9],
  ['Palak (spinach) curry', '🥬', 'Pulses and vegetables', '1 bowl (200 g)', 150, 7, 10, 9],
  ['Bhindi (okra) sabzi', '🥘', 'Pulses and vegetables', '1 bowl (200 g)', 160, 4, 14, 10],
  ['Salad (cucumber, tomato, onion)', '🥗', 'Pulses and vegetables', '1 plate (150 g)', 60, 2, 10, 1],
  ['Potato (boiled)', '🥔', 'Pulses and vegetables', '1 medium (150 g)', 130, 3, 30, 0.2],
  ['Broccoli (steamed)', '🥦', 'Pulses and vegetables', '1 cup (150 g)', 50, 4, 10, 0.5],
  ['Carrot', '🥕', 'Pulses and vegetables', '1 medium', 25, 0.6, 6, 0.1],
  ['Cucumber', '🥒', 'Pulses and vegetables', '1 medium', 30, 1, 7, 0.2],
  // Fruit
  ['Apple', '🍎', 'Fruit', '1 medium', 95, 0.5, 25, 0.3],
  ['Banana', '🍌', 'Fruit', '1 medium', 105, 1.3, 27, 0.4],
  ['Orange / kinnow', '🍊', 'Fruit', '1 medium', 62, 1.2, 15, 0.2],
  ['Mango', '🥭', 'Fruit', '1 cup (165 g)', 100, 1.4, 25, 0.6],
  ['Dates (khajoor)', '🌴', 'Fruit', '3 pieces', 70, 0.6, 19, 0.1],
  ['Grapes', '🍇', 'Fruit', '1 cup (150 g)', 100, 1, 27, 0.2],
  ['Watermelon', '🍉', 'Fruit', '2 cups (300 g)', 90, 2, 22, 0.4],
  ['Guava (amrood)', '🍐', 'Fruit', '1 medium', 68, 2.6, 14, 1],
  // Nuts
  ['Almonds', '🌰', 'Nuts and seeds', '10 pieces (14 g)', 80, 3, 3, 7],
  ['Peanuts', '🥜', 'Nuts and seeds', '30 g handful', 170, 7.5, 5, 14],
  ['Walnuts', '🌰', 'Nuts and seeds', '30 g', 195, 4.5, 4, 19],
  ['Peanut butter', '🥜', 'Nuts and seeds', '1 tablespoon (16 g)', 95, 4, 3, 8],
  // Pakistani dishes
  ['Chicken karahi', '🍗', 'Pakistani favourites', '1 bowl (200 g)', 330, 27, 8, 21],
  ['Nihari', '🍖', 'Pakistani favourites', '1 bowl (250 g)', 480, 30, 8, 36],
  ['Haleem', '🍲', 'Pakistani favourites', '1 bowl (250 g)', 360, 22, 36, 14],
  ['Mutton curry', '🍖', 'Pakistani favourites', '1 bowl (200 g)', 380, 24, 6, 28],
  ['Chicken tikka', '🍢', 'Pakistani favourites', '2 pieces (120 g)', 190, 25, 4, 8],
  ['Seekh kabab', '🍢', 'Pakistani favourites', '2 pieces (100 g)', 260, 18, 4, 19],
  ['Shami kabab', '🍘', 'Pakistani favourites', '2 pieces', 200, 12, 10, 12],
  ['Chapli kabab', '🍘', 'Pakistani favourites', '1 piece (100 g)', 280, 16, 6, 21],
  ['Aloo paratha', '🫓', 'Pakistani favourites', '1 paratha', 300, 6, 40, 13],
  ['Puri', '🫓', 'Pakistani favourites', '1 puri', 150, 2.5, 18, 8],
  ['Samosa', '🥟', 'Pakistani favourites', '1 samosa', 260, 5, 28, 14],
  ['Pakora', '🧆', 'Pakistani favourites', '4 pieces', 200, 5, 18, 12],
  ['Chana chaat', '🥗', 'Pakistani favourites', '1 bowl', 230, 10, 36, 5],
  ['Dahi bhalla', '🥣', 'Pakistani favourites', '1 plate', 260, 9, 34, 9],
  // Sweets and snacks
  ['Gulab jamun', '🍡', 'Sweets and snacks', '1 piece', 150, 2, 22, 6],
  ['Kheer', '🍚', 'Sweets and snacks', '1 bowl (150 g)', 220, 6, 34, 7],
  ['Jalebi', '🍥', 'Sweets and snacks', '2 pieces', 150, 1, 30, 4],
  ['Biscuits (digestive)', '🍪', 'Sweets and snacks', '2 biscuits', 140, 2, 20, 6],
  ['Potato chips', '🥔', 'Sweets and snacks', '1 small pack (28 g)', 150, 2, 15, 10],
  ['Chocolate bar', '🍫', 'Sweets and snacks', '1 bar (40 g)', 210, 3, 24, 12],
  // Fast food
  ['Chicken burger', '🍔', 'Fast food', '1 burger', 450, 24, 40, 20],
  ['Pizza slice', '🍕', 'Fast food', '1 slice', 285, 12, 36, 10],
  ['French fries', '🍟', 'Fast food', '1 medium (115 g)', 365, 4, 48, 17],
  ['Chicken shawarma', '🌯', 'Fast food', '1 roll', 450, 25, 40, 20],
  // Drinks
  ['Water', '💧', 'Drinks', '1 glass (250 ml)', 0, 0, 0, 0],
  ['Chai (milk, no sugar)', '🍵', 'Drinks', '1 cup (200 ml)', 45, 2, 4, 2],
  ['Chai (milk and sugar)', '🍵', 'Drinks', '1 cup (200 ml)', 90, 2.5, 13, 3],
  ['Black coffee', '☕', 'Drinks', '1 cup', 5, 0.3, 0, 0],
  ['Cola', '🥤', 'Drinks', '1 can (330 ml)', 140, 0, 35, 0],
  ['Orange juice', '🧃', 'Drinks', '1 glass (240 ml)', 110, 2, 26, 0.5],
  ['Sugarcane juice', '🧃', 'Drinks', '1 glass (250 ml)', 180, 0, 45, 0],
  ['Banana milkshake', '🥤', 'Drinks', '1 glass (300 ml)', 250, 9, 40, 6],
  ['Protein shake (with water)', '🥤', 'Drinks', '1 scoop', 120, 24, 3, 1.5],
];

export const FOODS = RAW.map(([name, emoji, category, serving, calories, protein, carbs, fat], i) => ({
  id: i, name, emoji, category, serving, calories, protein, carbs, fat,
}));

export const FOOD_CATEGORIES = [...new Set(FOODS.map((f) => f.category))];

const byName = new Map(FOODS.map((f) => [f.name.toLowerCase(), f]));
export const findFood = (name) => byName.get(String(name || '').trim().toLowerCase());

/** Foods that fit in `kcal` and give the most protein per calorie: simple "what can I eat now" ideas */
export function suggestFoods(kcal, limit = 6) {
  return FOODS.filter((f) => f.calories >= 40 && f.calories <= kcal && f.category !== 'Drinks' && f.category !== 'Fast food' && f.category !== 'Sweets and snacks')
    .map((f) => ({ f, score: f.protein / f.calories + (f.calories > 80 ? 0.05 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.f);
}

/** Scale one serving by a number of servings */
export const scaleFood = (food, qty = 1) => ({
  calories: Math.round(food.calories * qty),
  protein: Math.round(food.protein * qty * 10) / 10,
  carbs: Math.round(food.carbs * qty * 10) / 10,
  fat: Math.round(food.fat * qty * 10) / 10,
});
