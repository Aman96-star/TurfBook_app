// Usage: npm run seed:admin   (uses ADMIN_EMAIL / ADMIN_PASSWORD from .env)
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../modules/auth/user.model.js';

const email = (process.env.ADMIN_EMAIL || 'admin@turfconnect.com').toLowerCase();
const password = process.env.ADMIN_PASSWORD || 'Admin@123';

await mongoose.connect(process.env.MONGO_URI);
const existing = await User.findOne({ email });
if (existing) {
  console.log(`Admin already exists: ${email}`);
} else {
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  console.log(`Admin created: ${email}`);
}
await mongoose.disconnect();
