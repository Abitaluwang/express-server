import { Request, Response } from "express";
import { Book, BookStatus } from "../models/Book";

export class AdminDashboardController {
  // 1️⃣ Get book statistics
  async getBookStats(req: Request, res: Response): Promise<Response> {
    try {
      const totalBooks = await Book.countDocuments();
      const pending = await Book.countDocuments({ status: BookStatus.PENDING_REVIEW });
      const approved = await Book.countDocuments({ status: BookStatus.APPROVED });
      const published = await Book.countDocuments({ status: BookStatus.PUBLISHED });

      return res.status(200).json({
        totalBooks,
        pending,
        approved,
        published,
      });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // 2️⃣ Recent submissions
  async getRecentSubmissions(req: Request, res: Response): Promise<Response> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const books = await Book.find({ status: BookStatus.PENDING_REVIEW })
        .sort({ submittedAt: -1 })
        .limit(limit)
        .populate("userId", "firstName lastName email");

      return res.status(200).json({ recentSubmissions: books });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // 3️⃣ Author statistics
  async getAuthorStats(req: Request, res: Response): Promise<Response> {
    try {
      const authorStats = await Book.aggregate([
        {
          $group: {
            _id: "$userId",
            totalBooks: { $sum: 1 },
            approvedBooks: {
              $sum: { $cond: [{ $eq: ["$status", BookStatus.APPROVED] }, 1, 0] },
            },
            pendingBooks: {
              $sum: { $cond: [{ $eq: ["$status", BookStatus.PENDING_REVIEW] }, 1, 0] },
            },
          },
        },
      ]);

      return res.status(200).json({ authorStats });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // 4️⃣ Rating statistics
  async getRatingStats(req: Request, res: Response): Promise<Response> {
    try {
      const topBooks = await Book.find()
        .sort({ rating: -1 })
        .limit(5)
        .select("title rating")
        .populate("userId", "firstName lastName");

      const avgRatingResult = await Book.aggregate([
        { $group: { _id: null, avgRating: { $avg: "$rating" } } },
      ]);

      const avgRating = avgRatingResult[0]?.avgRating || 0;

      return res.status(200).json({ avgRating, topBooks });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }
}

 