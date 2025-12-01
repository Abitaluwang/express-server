import { Request, Response } from "express";
import { Book, BookStatus } from "../models/Book";

export class AdminReviewController {
  // Fetch all pending review books with pagination, sorting, filtering
  async getPendingBooks(req: Request, res: Response): Promise<Response> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const sortBy = (req.query.sortBy as string) || "submittedAt";
      const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;

      const authorId = req.query.authorId as string;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const filter: any = { status: BookStatus.PENDING_REVIEW };

      if (authorId) filter.userId = authorId;
      if (startDate || endDate) filter.submittedAt = {};
      if (startDate) filter.submittedAt.$gte = new Date(startDate);
      if (endDate) filter.submittedAt.$lte = new Date(endDate);

      const books = await Book.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("userId", "firstName lastName email");

      const total = await Book.countDocuments(filter);

      return res.status(200).json({
        page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        books,
      });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // Fetch a single book for detailed review
  async getSingleBook(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId } = req.params;
      const book = await Book.findById(bookId)
        .populate("userId", "firstName lastName email");

      if (!book) return res.status(404).json({ message: "Book not found" });

      return res.status(200).json(book);
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // Approve a book
  async approveBook(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId } = req.params;

      const book = await Book.findById(bookId);
      if (!book) return res.status(404).json({ message: "Book not found" });

      if (book.status === BookStatus.APPROVED)
        return res.status(400).json({ message: "Book is already approved" });

      book.status = BookStatus.APPROVED;
      book.approvedAt = new Date();
      book.rejectedAt = null;
      book.rejectionReason = null;

      await book.save();

      // Optional: send notification to author
      // sendNotification(book.userId, `Your book "${book.title}" has been approved.`);

      return res.status(200).json({ message: "Book approved successfully", book });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // Reject a book
  async rejectBook(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId } = req.params;
      const { reason } = req.body;

      if (!reason || reason.trim() === "")
        return res.status(400).json({ message: "Rejection reason is required" });

      const book = await Book.findById(bookId);
      if (!book) return res.status(404).json({ message: "Book not found" });

      if (book.status !== BookStatus.PENDING_REVIEW)
        return res.status(400).json({ message: "Only pending books can be rejected" });

      book.status = BookStatus.DRAFT;
      book.rejectedAt = new Date();
      book.rejectionReason = reason;
      book.approvedAt = null; // reset approval if any

      await book.save();

      // Optional: send notification to author
      // sendNotification(book.userId, `Your book "${book.title}" has been rejected: ${reason}`);

      return res.status(200).json({
        message: "Book rejected successfully",
        book: {
          id: book._id,
          title: book.title,
          status: book.status,
          rejectedAt: book.rejectedAt,
          rejectionReason: book.rejectionReason,
        },
      });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }
}

