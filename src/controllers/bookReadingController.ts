import { Request, Response } from "express";
import {Book}   from "../models/Book";

/**
 * GET /api/books/:bookId/pages/:pageNumber
 * Fetch a specific page's content by book ID and page number
 */
export const getPageByNumber = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId, pageNumber } = req.params;
    const pageNum = parseInt(pageNumber, 10);

    // ✅ Fetch only required fields from the database
    const book = await Book.findById(bookId).select("title pageCount pages");

    if (!book) {
      res.status(404).json({ status: "error", message: "Book not found" });
      return;
    }

    // ✅ Validate page range
    if (pageNum < 1 || pageNum > book.pageCount) {
      res.status(400).json({ status: "error", message: "Invalid page number" });
      return;
    }

    // ✅ Find requested page
    const pageData = book.pages.find((p) => p.pageNumber === pageNum);

    if (!pageData) {
      res.status(404).json({ status: "error", message: "Page not found" });
      return;
    }

    // ✅ Determine navigation flags
    const hasNextPage = pageNum < book.pageCount;
    const hasPrevPage = pageNum > 1;

    // ✅ Respond with structured data
    res.status(200).json({
      status: "success",
      bookId: book._id,
      title: book.title,
      currentPage: pageNum,
      totalPages: book.pageCount,
      content: pageData.content,
      hasNextPage,
      hasPrevPage,
    });
  } catch (error) {
    console.error("Error fetching page:", error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};
