const mongoose = require('mongoose');

const { Schema } = mongoose;

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const foodSchema = new Schema({
  name: { type: String, required: [true, 'Food name is required'], trim: true, maxlength: 80 },
  quantity: { type: Number, min: 0, max: 100000, default: 1 },
  unit: { type: String, trim: true, maxlength: 20, default: 'serving' },
  calories: { type: Number, min: 0, max: 20000, default: 0 },
  protein: { type: Number, min: 0, max: 2000, default: 0 }, // grams
  carbs: { type: Number, min: 0, max: 2000, default: 0 },
  fat: { type: Number, min: 0, max: 2000, default: 0 },
});

const mealSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, default: () => new Date(new Date().toISOString().slice(0, 10)) },
    mealType: { type: String, enum: MEAL_TYPES, required: [true, 'Choose a meal type'] },
    items: {
      type: [foodSchema],
      validate: [(v) => v.length > 0, 'Add at least one food item'],
    },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    // Totals are denormalised so analytics stay fast
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mealSchema.pre('validate', function totals(next) {
  const sum = (k) => Math.round(this.items.reduce((s, i) => s + (i[k] || 0), 0) * 10) / 10;
  this.calories = Math.round(sum('calories'));
  this.protein = sum('protein');
  this.carbs = sum('carbs');
  this.fat = sum('fat');
  next();
});

mealSchema.index({ user: 1, date: -1 });
mealSchema.index({ user: 1, mealType: 1, date: -1 });

mealSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Meal = mongoose.model('Meal', mealSchema);
Meal.MEAL_TYPES = MEAL_TYPES;
module.exports = Meal;
