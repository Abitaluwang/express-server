import { Router } from 'express';
import { BookAnalyticsController } from '../controllers/bookAnalyticsController';
import { authMiddleware  } from '../middlewares/auth.middleware';

const router = Router();
const analyticsController = new BookAnalyticsController();

// Protected routes - require authentication
router.use(authMiddleware );

// Get author with their books and stats
router.get('/authors/:authorId/stats', analyticsController.getAuthorWithBooks);

// Get detailed book information
router.get('/books/:bookId/details', analyticsController.getBookDetails);

// Get top performing books
router.get('/books/top', analyticsController.getTopBooks);

// Get genre statistics
router.get('/genres/stats', analyticsController.getGenreStats);

export default router;