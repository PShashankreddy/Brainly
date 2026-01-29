import mongoose, { Schema } from 'mongoose';

const shareLinkSchema = new Schema({
  hash: {
    type: String,
    required: true,
    unique: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
}, {
  timestamps: true,
});

export const ShareLink = mongoose.model('ShareLink', shareLinkSchema);