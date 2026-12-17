/** Sample day menus by goal. Calories are rough totals for the whole day. */
export const MENUS = [
  {
    goal: 'lose', title: 'Lose weight', kcal: '1500 to 1800', note: 'High in protein and fibre so you stay full on fewer calories.',
    meals: [
      { type: 'Breakfast', items: ['Omelette (2 eggs)', 'Roti / chapati', 'Chai (milk, no sugar)'] },
      { type: 'Lunch', items: ['Daal (masoor / moong)', 'Roti / chapati', 'Salad (cucumber, tomato, onion)', 'Yogurt / dahi (plain)'] },
      { type: 'Snack', items: ['Apple', 'Almonds'] },
      { type: 'Dinner', items: ['Chicken breast (grilled)', 'Mixed vegetable curry', 'Brown rice (cooked)'] },
    ],
  },
  {
    goal: 'maintain', title: 'Stay the same', kcal: '2000 to 2300', note: 'Balanced plates: half vegetables, a quarter protein, a quarter carbs.',
    meals: [
      { type: 'Breakfast', items: ['Aloo paratha', 'Yogurt / dahi (plain)', 'Chai (milk and sugar)'] },
      { type: 'Lunch', items: ['Chicken karahi', 'Roti / chapati', 'Salad (cucumber, tomato, onion)'] },
      { type: 'Snack', items: ['Banana', 'Peanuts'] },
      { type: 'Dinner', items: ['Chana masala', 'White rice (cooked)', 'Bhindi (okra) sabzi'] },
    ],
  },
  {
    goal: 'gain', title: 'Gain muscle or weight', kcal: '2600 to 3000', note: 'Add calories with protein first, then healthy carbs and fats.',
    meals: [
      { type: 'Breakfast', items: ['Omelette (2 eggs)', 'Paratha (plain)', 'Milk (full fat)', 'Banana'] },
      { type: 'Lunch', items: ['Chicken biryani', 'Yogurt / dahi (plain)', 'Salad (cucumber, tomato, onion)'] },
      { type: 'Snack', items: ['Banana milkshake', 'Peanut butter', 'Bread slice (brown)'] },
      { type: 'Dinner', items: ['Mutton curry', 'Roti / chapati', 'Daal (masoor / moong)'] },
    ],
  },
];
