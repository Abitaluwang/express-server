import express from "express";
import { RatingController } from "../controllers/ratingController";

const router = express.Router();
const controller = new RatingController();

// 1️⃣ POST /api/ratings
router.post("/", controller.createRating);

// 2️⃣ GET /api/ratings/book/:bookId
router.get("/book/:bookId", controller.getRatingsByBook);

export default router;
