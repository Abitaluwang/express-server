import { Router } from "express";
import { getPageByNumber } from "../controllers/bookReadingController";

const router = Router();

// GET specific page by book ID and page number
router.get("/books/:bookId/pages/:pageNumber", getPageByNumber);

export default router;
