import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: [true, 'Rating is required'], min: [1, 'Minimum rating is 1'], max: [5, 'Maximum rating is 5'] },
    comment: { type: String, trim: true, maxlength: [500, 'Comment must be 500 characters or less'] },
  },
  { timestamps: true }
);

// One review per user per turf
reviewSchema.index({ turf: 1, user: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
