import { Request, Response } from "express";
import { Book } from "../models/Book";

/**
 * ✅ Fetch specific page by bookId + pageNumber
 * GET /api/books/:bookId/pages/:pageNumber
 */
export const getPageByNumber = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId, pageNumber } = req.params;
    const pageNum = parseInt(pageNumber, 10);

    // Find only required fields
    const book = await Book.findById(bookId).select({
      title: 1,
      pageCount: 1,
      pages: { $elemMatch: { pageNumber: pageNum } },
    });

    if (!book) {
      res.status(404).json({ status: "error", message: "Book not found" });
      return;
    }

    // Validate range
    if (pageNum < 1 || pageNum > book.pageCount) {
      res.status(400).json({ status: "error", message: "Invalid page number" });
      return;
    }

    const pageData = book.pages?.[0];
    if (!pageData) {
      res.status(404).json({ status: "error", message: "Page not found" });
      return;
    }

    const hasNextPage = pageNum < book.pageCount;
    const hasPrevPage = pageNum > 1;

    res.status(200).json({
      status: "success",
      bookId,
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

/**
 * ✅ Fetch first page
 * GET /api/books/:bookId/first-page
 */
export const getFirstPage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId).select({
      title: 1,
      pageCount: 1,
      pages: { $elemMatch: { pageNumber: 1 } },
    });

    if (!book) {
      res.status(404).json({ status: "error", message: "Book not found" });
      return;
    }

    const firstPage = book.pages?.[0];
    if (!firstPage) {
      res.status(404).json({ status: "error", message: "First page not found" });
      return;
    }

    res.status(200).json({
      status: "success",
      bookId,
      title: book.title,
      currentPage: 1,
      totalPages: book.pageCount,
      content: firstPage.content,
      hasNextPage: book.pageCount > 1,
      hasPrevPage: false,
    });
  } catch (error) {
    console.error("Error fetching first page:", error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

/**
 * ✅ Fetch last page
 * GET /api/books/:bookId/last-page
 */
export const getLastPage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId).select("title pageCount pages");
    if (!book) {
      res.status(404).json({ status: "error", message: "Book not found" });
      return;
    }

    const lastPageNumber = book.pageCount;
    const lastPage = book.pages.find((p) => p.pageNumber === lastPageNumber);

    if (!lastPage) {
      res.status(404).json({ status: "error", message: "Last page not found" });
      return;
    }

    res.status(200).json({
      status: "success",
      bookId,
      title: book.title,
      currentPage: lastPageNumber,
      totalPages: book.pageCount,
      content: lastPage.content,
      hasNextPage: false,
      hasPrevPage: book.pageCount > 1,
    });
  } catch (error) {
    console.error("Error fetching last page:", error);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};
