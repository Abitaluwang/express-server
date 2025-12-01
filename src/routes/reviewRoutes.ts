import express from "express";
import { ReviewController } from "../controllers/reviewController";

const router = express.Router();
const controller = new ReviewController();

router.post("/", controller.createReview);
router.get("/:bookId", controller.getReviewsByBook);

export default router;
