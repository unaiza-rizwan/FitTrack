const mongoose = require('mongoose');

const { Schema } = mongoose;

const replySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: [true, 'Write a reply first'], trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Add a title'], trim: true, maxlength: 120 },
    body: { type: String, required: [true, 'Write something first'], trim: true, maxlength: 3000 },
    category: { type: String, enum: ['general', 'workouts', 'nutrition', 'motivation', 'help'], default: 'general' },
    replies: [replySchema],
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ title: 'text', body: 'text' });

postSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Post', postSchema);
