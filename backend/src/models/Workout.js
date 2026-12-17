const mongoose = require('mongoose');

const { Schema } = mongoose;

const CATEGORIES = ['strength', 'cardio', 'yoga', 'hiit', 'flexibility', 'sports', 'other'];

const exerciseSchema = new Schema(
  {
    name: { type: String, required: [true, 'Exercise name is required'], trim: true, maxlength: 80 },
    sets: { type: Number, min: 0, max: 100, default: 1 },
    reps: { type: Number, min: 0, max: 1000, default: 0 },
    weight: { type: Number, min: 0, max: 2000, default: 0 }, // kg
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { _id: true }
);

const workoutSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Workout name is required'], trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, default: 'strength' },
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 24 }],
      validate: [(v) => v.length <= 10, 'Use at most 10 tags'],
    },
    date: { type: Date, required: true, default: () => new Date(new Date().toISOString().slice(0, 10)) },
    durationMin: { type: Number, min: 0, max: 1440, default: 0 },
    caloriesBurned: { type: Number, min: 0, max: 20000, default: 0 },
    exercises: [exerciseSchema],
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    status: { type: String, enum: ['planned', 'completed'], default: 'planned' },
    completedAt: Date,
  },
  { timestamps: true }
);

workoutSchema.index({ user: 1, date: -1 });
workoutSchema.index({ user: 1, status: 1, date: -1 });
workoutSchema.index({ user: 1, category: 1 });
workoutSchema.index({ user: 1, tags: 1 });

workoutSchema.virtual('totalVolume').get(function totalVolume() {
  return (this.exercises || []).reduce((sum, e) => sum + e.sets * e.reps * e.weight, 0);
});

workoutSchema.set('toJSON', {
  virtuals: true,
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Workout = mongoose.model('Workout', workoutSchema);
Workout.CATEGORIES = CATEGORIES;
module.exports = Workout;
