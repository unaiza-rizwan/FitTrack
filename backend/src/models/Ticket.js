const mongoose = require('mongoose');

const { Schema } = mongoose;

const ticketSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: [true, 'Add a subject'], trim: true, maxlength: 120 },
    category: { type: String, enum: ['help', 'bug', 'feedback'], default: 'help' },
    message: { type: String, required: [true, 'Describe what you need'], trim: true, maxlength: 3000 },
    status: { type: String, enum: ['open', 'answered', 'closed'], default: 'open' },
    responses: [
      {
        from: { type: String, enum: ['user', 'support'], required: true },
        message: { type: String, required: true, trim: true, maxlength: 3000 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

ticketSchema.set('toJSON', {
  transform(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Ticket', ticketSchema);
