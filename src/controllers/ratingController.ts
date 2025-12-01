import { Request, Response } from "express";
import Rating from "../models/rating";
import { Book } from "../models/Book";

export class RatingController {
  // ✅ Create a new rating (public)
  async createRating(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId, name, mobileNumber, ratingValue, review } = req.body;

      // --- Validation ---
      if (!name || !mobileNumber || !ratingValue) {
        return res
          .status(400)
          .json({ status: "error", message: "Name, mobile, and rating are required" });
      }

      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(mobileNumber)) {
        return res
          .status(400)
          .json({ status: "error", message: "Invalid mobile number" });
      }

      if (ratingValue < 1 || ratingValue > 5) {
        return res
          .status(400)
          .json({ status: "error", message: "Rating must be between 1 and 5" });
      }

      // --- Find book ---
      const book = await Book.findById(bookId);
      if (!book) {
        return res
          .status(404)
          .json({ status: "error", message: "Book not found" });
      }

      // --- Prevent duplicate rating (same book + same mobile) ---
      const existing = await Rating.findOne({
        book: bookId,
        "user.mobileNumber": mobileNumber,
      });

      if (existing) {
        return res
          .status(400)
          .json({ status: "error", message: "You have already rated this book" });
      }

      // --- Create new rating ---
      const rating = await Rating.create({
        book: bookId,
        user: {
          name,
          mobileNumber,
        },
        ratingValue,
        review,
      });

      // --- Update book's average rating ---
      const allRatings = await Rating.find({ book: bookId });
      const total = allRatings.length;
      const sum = allRatings.reduce((acc, r) => acc + r.ratingValue, 0);
      const average = parseFloat((sum / total).toFixed(1));

      book.rating = average; // make sure Book model has "rating" field
      await book.save();

      // --- Response ---
      return res.status(201).json({
        status: "success",
        message: "Rating submitted successfully",
        data: {
          bookId: book._id,
          averageRating: average,
          ratingCount: total,
          rating,
        },
      });
    } catch (error) {
      console.error("Error creating rating:", error);
      return res
        .status(500)
        .json({ status: "error", message: "Server error" });
    }
  }

  // ✅ Get all ratings for a book
  async getRatingsByBook(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId } = req.params;
      const ratings = await Rating.find({ book: bookId }).sort({ createdAt: -1 });

      return res.status(200).json({
        status: "success",
        total: ratings.length,
        ratings,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ status: "error", message: (error as Error).message });
    }
  }
}
