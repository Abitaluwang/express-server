import dotenv from 'dotenv';

dotenv.config();

export const config = {
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/todoApp',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    // Add other configuration variables as needed
};