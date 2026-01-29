import mongoose, { Schema } from 'mongoose';

const contentSchema = new Schema({
  link: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['document', 'tweet', 'youtube', 'link'],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  tags: [{
    type: Schema.Types.ObjectId,
    ref: 'Tag',
  }],
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

export const Content = mongoose.model('Content', contentSchema);