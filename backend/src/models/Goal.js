const mongoose = require('mongoose');

const { Schema } = mongoose;

const goalSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Give your goal a title'], trim: true, maxlength: 100 },
    // weight: synced from progress logs, workouts: counts completed workouts, custom: updated by hand
    type: { type: String, enum: ['weight', 'workouts', 'custom'], default: 'custom' },
    direction: { type: String, enum: ['increase', 'decrease'], default: 'increase' },
    startValue: { type: Number, default: 0 },
    current: { type: Number, default: 0 },
    target: { type: Number, required: [true, 'Set a target value'] },
    unit: { type: String, trim: true, maxlength: 16, default: '' },
    deadline: Date,
    status: { type: String, enum: ['active', 'achieved'], default: 'active' },
    achievedAt: Date,
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, status: 1 });

goalSchema.methods.isReached = function isReached() {
  return this.direction === 'decrease' ? this.current <= this.target : this.current >= this.target;
};

goalSchema.virtual('percent').get(function percent() {
  const span = this.target - this.startValue;
  if (span === 0) return 100;
  const p = ((this.current - this.startValue) / span) * 100;
  return Math.max(0, Math.min(100, Math.round(p)));
});

goalSchema.set('toJSON', {
  virtuals: true,
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Goal', goalSchema);
