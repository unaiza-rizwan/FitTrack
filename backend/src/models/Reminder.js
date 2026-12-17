const mongoose = require('mongoose');

const { Schema } = mongoose;

const reminderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Give the reminder a title'], trim: true, maxlength: 100 },
    type: { type: String, enum: ['workout', 'meal', 'goal', 'other'], default: 'workout' },
    time: { type: String, required: [true, 'Choose a time'], match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must look like 07:30'] },
    days: { type: [{ type: Number, min: 0, max: 6 }], default: [0, 1, 2, 3, 4, 5, 6] }, // 0 = Sunday
    enabled: { type: Boolean, default: true },
    tzOffset: { type: Number, default: 0 }, // minutes, same sign as Date.getTimezoneOffset()
    lastFiredKey: { type: String, default: '' },
  },
  { timestamps: true }
);

reminderSchema.index({ enabled: 1, tzOffset: 1, time: 1 });

reminderSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.lastFiredKey;
    return ret;
  },
});

module.exports = mongoose.model('Reminder', reminderSchema);
