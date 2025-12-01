import express from "express";
import { PublicBookController } from "../controllers/publicBookController";

const router = express.Router();
const controller = new PublicBookController();

// GET /api/books - fetch published books with pagination, search, filter
router.get("/", controller.getPublishedBooks);


// Get single book details
router.get("/:bookId", controller.getBookDetails);
export default router;
