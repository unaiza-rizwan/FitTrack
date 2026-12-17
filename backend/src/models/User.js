const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { encrypt, decrypt, blindIndex } = require('../utils/crypto');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [24, 'Username can be at most 24 characters'],
      match: [/^[a-z0-9_.]+$/, 'Username can only use letters, numbers, dots and underscores'],
    },
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    // Personal data is encrypted at rest (AES-256-GCM). emailHash is a keyed hash used for lookups/uniqueness.
    emailEnc: { type: String, select: true },
    emailHash: { type: String, required: [true, 'Email is required'], unique: true },
    password: { type: String, required: true, minlength: 8, select: false },
    passwordChangedAt: Date,
    avatar: { type: String, default: '' },
    bio: { type: String, maxlength: 240, default: '' },
    gender: { type: String, enum: ['', 'female', 'male', 'other'], default: '' },
    birthDate: Date,
    heightCm: { type: Number, min: 50, max: 260 },
    weightKg: { type: Number, min: 20, max: 500 },
    fitnessLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // Accounts created before email verification existed (field missing) count as verified
    emailVerified: { type: Boolean, default: true },
    onboardingDone: { type: Boolean, default: true },
    verification: { codeHash: String, expiresAt: Date, attempts: { type: Number, default: 0 }, sentAt: Date },
    reset: { codeHash: String, expiresAt: Date, attempts: { type: Number, default: 0 }, sentAt: Date },

    consent: {
      accepted: { type: Boolean, default: false },
      acceptedAt: Date,
      policyVersion: { type: String, default: '1.0' },
    },
    privacy: {
      profileVisibility: { type: String, enum: ['public', 'private'], default: 'public' },
      shareWorkouts: { type: Boolean, default: false },
      shareProgress: { type: Boolean, default: false },
    },
    preferences: {
      units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
      theme: { type: String, enum: ['dark', 'light', 'system'], default: 'dark' },
      dailyCalorieTarget: { type: Number, default: 2200, min: 800, max: 10000 },
      weeklyWorkoutTarget: { type: Number, default: 4, min: 1, max: 14 },
      notifications: {
        enabled: { type: Boolean, default: true },
        workouts: { type: Boolean, default: true },
        goals: { type: Boolean, default: true },
        social: { type: Boolean, default: true },
        reminders: { type: Boolean, default: true },
        system: { type: Boolean, default: true },
      },
    },

    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    failedLogins: { type: Number, default: 0 },
    lockUntil: Date,
    lastLoginAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.password;
        delete ret.emailEnc;
        delete ret.emailHash;
        delete ret.failedLogins;
        delete ret.lockUntil;
        delete ret.passwordChangedAt;
        delete ret.verification;
        delete ret.reset;
        delete ret.__v;
        delete ret._id;
        delete ret.followers;
        delete ret.following;
        ret.followersCount = doc.followers ? doc.followers.length : 0;
        ret.followingCount = doc.following ? doc.following.length : 0;
        return ret;
      },
    },
  }
);

userSchema
  .virtual('email')
  .get(function getEmail() {
    return this.emailEnc ? decrypt(this.emailEnc) : undefined;
  })
  .set(function setEmail(value) {
    this.emailEnc = encrypt(value.trim().toLowerCase());
    this.emailHash = blindIndex(value);
  });

userSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date();
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.statics.findByLogin = function findByLogin(login) {
  const id = String(login).trim().toLowerCase();
  if (id.includes('@')) return this.findOne({ emailHash: blindIndex(id) }).select('+password');
  return this.findOne({ username: id }).select('+password');
};

userSchema.statics.hashEmail = blindIndex;

userSchema.index({ name: 'text', username: 'text' });

module.exports = mongoose.model('User', userSchema);
