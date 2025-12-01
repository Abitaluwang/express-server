import { Router } from "express";
import {
  getPageByNumber,
  getFirstPage,
  getLastPage,
} from "../controllers/bookPageController";

const router = Router();

// Page navigation routes
router.get("/:bookId/pages/:pageNumber", getPageByNumber);
router.get("/:bookId/first-page", getFirstPage);
router.get("/:bookId/last-page", getLastPage);

export default router;
