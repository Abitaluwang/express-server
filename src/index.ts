import express from 'express';
import cors from 'cors'; // <-- Add this
import { config } from './config/config.js';
import { connectDB } from './config/database.js';
import { errorHandler } from './middlewares/error.middleware.js';
import routes from './routes/index.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import router from './routes/reviewRoutes.js';
import adminRouter from './routes/adminReviewRoutes';
import dashboardRouter from './routes/adminDashboardRoutes';
import publicBookRouter from './routes/publicBookRoutes';
import ratingRoutes from './routes/ratingRoutes.js';
import bookReadingRoutes from './routes/bookReadingRoutes.js';
import bookPageRoutes from './routes/bookPageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

const app = express();

// Middleware
app.use(cors()); // <-- Add this
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reviews', router);
app.use('/api/admin', adminRouter);
app.use('/api/admin/dashboard', dashboardRouter);
app.use('/books', publicBookRouter);
app.use('/api/ratings', ratingRoutes);
app.use('/api', bookReadingRoutes);
app.use('/api/book-pages', bookPageRoutes);

app.use('/uploads', express.static('uploads'));
app.use('/api/upload', uploadRoutes);

// Error handling
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(config.port, () => {
            console.log(`Server is running on port ${config.port} in ${config.nodeEnv} mode`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
