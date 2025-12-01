import { Router } from 'express';
import userRoutes from './userRoutes';
import todoRoutes from './todoRoutes';
import authorRoutes from './authorRoutes';
import bookRoutes from './bookRoutes';
import authRoutes from './authRoutes';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/todos', todoRoutes);
router.use('/authors',authorRoutes);
router.use('/books',bookRoutes);
export default router;



