import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import {
  register,
  login,
  googleAuth,
  logout,
  getMe,
  updateLanguage,
  setRole,
  saveConsent,
  deleteMyAccount,
} from "../controllers/authController.js";

const router = Router();

router.post(
  "/auth/register",
  authLimiter,
  [body("username").trim().notEmpty(), body("password").isLength({ min: 6 })],
  validate,
  register
);
router.post("/auth/login", authLimiter, [body("username").trim().notEmpty(), body("password").notEmpty()], validate, login);
router.post("/auth/google", authLimiter, [body("idToken").notEmpty()], validate, googleAuth);
router.post("/auth/logout", protect, logout);
router.get("/auth/me", protect, getMe);
router.patch("/users/me/language", protect, [body("language").isIn(["en", "hi", "mr"])], validate, updateLanguage);
router.post("/users/me/role", protect, [body("role").isIn(["family", "helper"])], validate, setRole);
router.post("/users/me/consent", protect, saveConsent);
router.delete("/users/me", protect, deleteMyAccount);

export default router;