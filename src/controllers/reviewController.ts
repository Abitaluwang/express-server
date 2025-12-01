import { Request, Response } from "express";
import { Review } from "../models/review";

export class ReviewController {
  // CREATE review
  async createReview(req: Request, res: Response): Promise<void> {
    try {
      const { bookId, userId, rating, comment } = req.body;

      const review = await Review.create({ bookId, userId, rating, comment });
      res.status(201).json({ message: "Review added successfully", review });
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  }

  // GET all reviews for a book
  async getReviewsByBook(req: Request, res: Response): Promise<void> {
    try {
      const { bookId } = req.params;
      const reviews = await Review.find({ bookId }).populate("userId", "firstName lastName");
      res.status(200).json(reviews);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }
}
