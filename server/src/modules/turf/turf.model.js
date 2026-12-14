import mongoose from 'mongoose';

export const SPORTS = ['football', 'cricket', 'badminton', 'pickleball', 'basketball', 'tennis'];

const turfSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Turf name is required'], trim: true, minlength: [3, 'Name must be at least 3 characters'] },
    description: { type: String, trim: true, maxlength: [1000, 'Description is too long'] },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    area: { type: String, required: [true, 'Area is required'], trim: true }, // e.g. HITEC City, Madhapur
    city: { type: String, default: 'Hyderabad', trim: true },
    sports: {
      type: [{ type: String, enum: { values: SPORTS, message: 'Unsupported sport: {VALUE}' } }],
      validate: [(v) => v.length > 0, 'Select at least one sport'],
    },
    pricePerHour: { type: Number, required: [true, 'Price per hour is required'], min: [0, 'Price cannot be negative'] },
    openHour: { type: Number, default: 6, min: 0, max: 23 },
    closeHour: {
      type: Number,
      default: 23,
      min: 1,
      max: 24,
      validate: { validator: function (v) { return v > this.openHour; }, message: 'Closing time must be after opening time' },
    },
    images: [String],
    amenities: [String],
    status: { type: String, enum: ['approved', 'blocked'], default: 'approved' },
  },
  { timestamps: true }
);

export default mongoose.model('Turf', turfSchema);
