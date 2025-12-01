import express from "express";
import  {AdminDashboardController } from "../controllers/adminDashboardController";
import { authMiddleware } from "../middlewares/auth.middleware";

const dashboardRouter = express.Router();
const controller = new AdminDashboardController();

dashboardRouter.get("/books/stats", authMiddleware, controller.getBookStats);
dashboardRouter.get("/books/recent", authMiddleware, controller.getRecentSubmissions);
dashboardRouter.get("/authors/stats", authMiddleware, controller.getAuthorStats);
dashboardRouter.get("/ratings/stats", authMiddleware, controller.getRatingStats);

export default dashboardRouter;
