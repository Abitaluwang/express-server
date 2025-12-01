import dotenv from 'dotenv';
import { connectDB } from '../config/database.js';
import {User} from '../models/user.js';

dotenv.config();

const initializeDatabase = async () => {
  try {
    await connectDB();

    console.log('🚀 Connected to MongoDB, starting initialization...');

    const adminExists = await User.findOne({ role: 'admin' });

    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Default admin user created.');
    } else {
      console.log('ℹ️ Admin user already exists.');
    }

    console.log('✅ Database initialization complete.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

initializeDatabase();
