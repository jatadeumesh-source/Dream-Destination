import express from "express";
import {
  register,
  login,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  logout,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import {
  emailVerificationLimiter,
  loginLimiter,
  passwordResetLimiter,
  passwordResetRequestLimiter,
  registrationLimiter,
  resendVerificationLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/register", registrationLimiter, register);
router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePassword);
router.post("/forgot-password", passwordResetRequestLimiter, forgotPassword);
router.post("/reset-password", passwordResetLimiter, resetPassword);
router.post("/verify-email", emailVerificationLimiter, verifyEmail);
router.post("/resend-verification", resendVerificationLimiter, emailVerificationLimiter, resendVerification);
router.post("/logout", protect, logout);

export default router;
