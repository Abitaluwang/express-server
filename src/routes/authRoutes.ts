import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();
const authController = new AuthController();

// Auth Routes
router.post("/register", authController.createUser);
router.post("/login", authController.login);
router.get("/me", authMiddleware, authController.getMe);
router.patch("/update-password", authMiddleware, authController.updatePassword);

export default router;


   
   