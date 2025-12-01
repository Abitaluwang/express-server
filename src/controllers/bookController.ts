import { Request, Response, NextFunction } from 'express';
import { Book, } from '../models/Book';
import { AppError } from '../middlewares/error.middleware';

// ---------------- Book CRUD ----------------

// Create a new book
export const createBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.create(req.body);
        res.status(201).json({
            status: 'success',
            data: { book }
        });
    } catch (error) {
        next(error);
    }
};

// Get all books
export const getAllBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const books = await Book.find().populate('userId', 'firstName lastName email');
        res.status(200).json({
            status: 'success',
            results: books.length,
            data: { books }
        });
    } catch (error) {
        next(error);
    }
};

// Get a single book by ID
export const getBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.findById(req.params.id).populate('userId', 'firstName lastName email');
        if (!book) return next(new AppError('No book found with that ID', 404));
        res.status(200).json({
            status: 'success',
            data: { book }
        });
    } catch (error) {
        next(error);
    }
};

// Update a book
export const updateBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!book) return next(new AppError('No book found with that ID', 404));
        res.status(200).json({
            status: 'success',
            data: { book }
        });
    } catch (error) {
        next(error);
    }
};

// Delete a book
export const deleteBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));
        res.status(204).json({ status: 'success', data: null });
    } catch (error) {
        next(error);
    }
};

// ---------------- Page Content Management ----------------

// Add a page
export const addPage = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { pageNumber, content } = req.body;
        const book = await Book.findById(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));

        if (book.pages.some(p => p.pageNumber === pageNumber)) {
            return next(new AppError(`Page ${pageNumber} already exists`, 400));
        }

        book.pages.push({ pageNumber, content });
        book.pageCount = book.pages.length;
        await book.save();

        res.status(201).json({ status: 'success', data: { pages: book.pages } });
    } catch (error) {
        next(error);
    }
};

// Update a page
export const updatePage = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { pageNumber } = req.params;
        const { content } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));

        const page = book.pages.find(p => p.pageNumber === Number(pageNumber));
        if (!page) return next(new AppError('No page found with that number', 404));

        page.content = content;
        await book.save();

        res.status(200).json({ status: 'success', data: { page } });
    } catch (error) {
        next(error);
    }
};

// Delete a page
export const deletePage = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { pageNumber } = req.params;
        const book = await Book.findById(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));

        const index = book.pages.findIndex(p => p.pageNumber === Number(pageNumber));
        if (index === -1) return next(new AppError('No page found with that number', 404));

        book.pages.splice(index, 1);
        book.pageCount = book.pages.length;
        await book.save();

        res.status(204).json({ status: 'success', data: null });
    } catch (error) {
        next(error);
    }
};

// Get all pages
export const getPages = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));

        res.status(200).json({ status: 'success', data: { pages: book.pages } });
    } catch (error) {
        next(error);
    }
};

// ---------------- Submission for Review ----------------

// Submit book for review
export const submitBookForReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return next(new AppError('No book found with that ID', 404));

        // Validation
        if (!book.title || !book.description || !book.coverImage || book.pages.length === 0) {
            return next(new AppError('All required fields must be filled before submission', 400));
        }

        // Change status and add submission timestamp
        book.status = 'PENDING_REVIEW';
        book.submittedAt = new Date();
        await book.save();

        res.status(200).json({ status: 'success', message: 'Book submitted for review', data: { book } });
    } catch (error) {
        next(error);
    }
};
