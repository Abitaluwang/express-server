import { Request, Response } from "express";
import { Book, BookStatus } from "../models/Book";
import mongoose from "mongoose";

export class PublicBookController {
  // Fetch published books with pagination, sorting, filtering, and search
  async getPublishedBooks(req: Request, res: Response): Promise<Response> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const sortBy = (req.query.sortBy as string) || "publishDate"; // newest by default
      const sortOrder = req.query.sortOrder === "asc" ? 1 : -1; // default descending

      const authorName = req.query.authorName as string;
      const search = req.query.search as string;

      const filter: any = { status: BookStatus.PUBLISHED };

      if (authorName) {
        filter["userId"] = await this.getAuthorIdsByName(authorName);
      }

      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const books = await Book.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("userId", "firstName lastName");

      const total = await Book.countDocuments(filter);

      const response = books.map((book) => ({
        id: book._id,
        title: book.title,
        description: book.description,
        author: book.userId,
        coverImage: book.coverImage,
        rating: book.rating,
        publishDate: book.publishDate,
        genre: book.genre,
        price: book.price,
      }));

      return res.status(200).json({
        page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        books: response,
      });
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // Fetch single published book details
  async getBookDetails(req: Request, res: Response): Promise<Response> {
    try {
      const { bookId } = req.params;

      const book = await Book.findOne({ _id: bookId, status: BookStatus.PUBLISHED })
        .populate("userId", "firstName lastName email");

      if (!book) {
        return res.status(404).json({ message: "Book not found or not published" });
      }

      const response = {
        id: book._id,
        title: book.title,
        description: book.description,
        coverImage: book.coverImage,
        price: book.price,
        publishDate: book.publishDate,
        genre: book.genre,
        pageCount: book.pageCount,
        pages: book.pages,
        author: book.userId,
        rating: book.rating,
        totalRatings: book.reviews.length
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({ error: (error as Error).message });
    }
  }

  // Helper: get userIds by author name
  private async getAuthorIdsByName(name: string): Promise<mongoose.Types.ObjectId[]> {
    const users = await mongoose.model("User").find({
      $or: [
        { firstName: { $regex: name, $options: "i" } },
        { lastName: { $regex: name, $options: "i" } },
      ],
    }).select("_id");

    return users.map((user: any) => user._id);
  }
}

