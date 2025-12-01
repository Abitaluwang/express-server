import express from "express";
import { AdminReviewController } from "../controllers/adminReviewController";
import { authMiddleware } from "../middlewares/auth.middleware";

const adminRouter = express.Router();
const controller = new AdminReviewController();

// Get all pending review books
adminRouter.get(
  "/review-queue",
  authMiddleware,
  controller.getPendingBooks
);

// Get single book for detailed review
adminRouter.get(
  "/review-queue/:bookId",
  authMiddleware,
  controller.getSingleBook
);

// Approve a book
adminRouter.patch(
  "/review-queue/:bookId/approve",
  authMiddleware,
  controller.approveBook
);

// Reject a book
adminRouter.patch(
  "/review-queue/:bookId/reject",
  authMiddleware,
  controller.rejectBook
);

export default adminRouter;
