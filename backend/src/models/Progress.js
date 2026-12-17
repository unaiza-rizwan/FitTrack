const mongoose = require('mongoose');

const { Schema } = mongoose;

const m = { type: Number, min: 0, max: 400 };

const progressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, default: () => new Date(new Date().toISOString().slice(0, 10)) },
    weightKg: { type: Number, min: 20, max: 500 },
    bodyFat: { type: Number, min: 1, max: 80 },
    measurements: { chest: m, waist: m, hips: m, arms: m, thighs: m, neck: m }, // cm
    metrics: [
      {
        name: { type: String, required: true, trim: true, maxlength: 60 }, // e.g. "5K run time", "Bench press 1RM"
        value: { type: Number, required: true },
        unit: { type: String, trim: true, maxlength: 16, default: '' },
      },
    ],
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, date: -1 });

progressSchema.pre('validate', function atLeastOne(next) {
  const hasMeasure = this.measurements && Object.values(this.measurements.toObject ? this.measurements.toObject() : this.measurements).some((v) => v != null);
  if (this.weightKg == null && this.bodyFat == null && !hasMeasure && !(this.metrics && this.metrics.length)) {
    this.invalidate('weightKg', 'Add a weight, measurement or performance metric');
  }
  next();
});

progressSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Progress', progressSchema);
