import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    turf: { type: mongoose.Schema.Types.ObjectId, ref: 'Turf', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slot: { type: Number, required: true, min: 0, max: 23 }, // start hour, 18 = 18:00-19:00
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
    // true while the booking holds the slot; set to false when cancelled/expired
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Double-booking guard: only one ACTIVE booking per turf + date + slot.
// Enforced by MongoDB itself, so it holds even for simultaneous requests.
bookingSchema.index(
  { turf: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

export default mongoose.model('Booking', bookingSchema);
