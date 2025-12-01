import { Request, Response } from 'express';
import { BookAnalyticsService } from '../services/BookAnalyticsService';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../middlewares/error.middleware';

export class BookAnalyticsController {
    private analyticsService: BookAnalyticsService;

    constructor() {
        this.analyticsService = new BookAnalyticsService();
    }

    /**
     * Get author with their books and stats
     */
    public getAuthorWithBooks = catchAsync(async (req: Request, res: Response) => {
        const { authorId } = req.params;

        if (!authorId) {
            throw new AppError('Author ID is required', 400);
        }

        const authorData = await this.analyticsService.getAuthorWithBooks(authorId);

        if (!authorData) {
            throw new AppError('Author not found', 404);
        }

        res.status(200).json({
            status: 'success',
            data: authorData
        });
    });

    /**
     * Get detailed book information
     */
    public getBookDetails = catchAsync(async (req: Request, res: Response) => {
        const { bookId } = req.params;

        if (!bookId) {
            throw new AppError('Book ID is required', 400);
        }

        const bookDetails = await this.analyticsService.getBookDetails(bookId);

        if (!bookDetails) {
            throw new AppError('Book not found', 404);
        }

        res.status(200).json({
            status: 'success',
            data: bookDetails
        });
    });

    /**
     * Get top performing books
     */
    public getTopBooks = catchAsync(async (req: Request, res: Response) => {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

        const topBooks = await this.analyticsService.getTopBooks(limit);

        res.status(200).json({
            status: 'success',
            results: topBooks.length,
            data: topBooks
        });
    });

    /**
     * Get genre statistics
     */
    public getGenreStats = catchAsync(async (req: Request, res: Response) => {
        const stats = await this.analyticsService.getGenreStats();

        res.status(200).json({
            status: 'success',
            results: stats.length,
            data: stats
        });
    });
}