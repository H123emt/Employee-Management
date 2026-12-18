import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import { ROLES } from '../config/constants.js';

const seed = async () => {
  await connectDB();

  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@peoplehub.com').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password) {
    console.error('SEED_ADMIN_PASSWORD is required in environment variables.');
    process.exit(1);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Super Admin already exists. Skipping creation.');
  } else {
    await User.create({
      name: 'Super Admin',
      email,
      password,
      role: ROLES.SUPER_ADMIN,
      isActive: true,
    });
    console.log('Default Super Admin created successfully.');
    if (process.env.NODE_ENV !== 'production') {
      console.log(`Dev login email: ${email}`);
    }
  }

  const settings = await OrganizationSettings.findOne();
  if (!settings) {
    await OrganizationSettings.create({});
    console.log('Default Organization Settings initialized.');
  }

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
