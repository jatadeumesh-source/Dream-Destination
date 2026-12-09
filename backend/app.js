
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import db from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import destinationRoutes from "./routes/destinationRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import itineraryRoutes from "./routes/itineraryRoutes.js";
import travelToolsRoutes from "./routes/travelToolsRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes, { razorpayWebhook } from "./routes/paymentRoutes.js";
import { requireOwnProfileImage } from "./controllers/profileController.js";
import { protect } from "./middleware/authMiddleware.js";
import { PROFILE_UPLOAD_DIR } from "./middleware/uploadMiddleware.js";
import { paymentWebhookLimiter } from "./middleware/rateLimitMiddleware.js";
import contactRoutes from "./routes/contactRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Body Parsers
app.post("/api/payments/webhooks/razorpay", paymentWebhookLimiter, express.raw({ type: "application/json", limit: "1mb" }), razorpayWebhook);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Welcome Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Dream Destination API",
  });
});

// Backend Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Dream Destination Backend is running",
  });
});

// Database Health Check
app.get("/api/health/db", async (req, res) => {
  try {
    const connection = await db.getConnection();
    connection.release();

    res.status(200).json({
      success: true,
      message: "MySQL Database Connected Successfully",
    });
  } catch (error) {
    console.error("Database Error:", error.message);

    res.status(503).json({
      success: false,
      message: "MySQL Database Connection Failed",
    });
  }
});

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/itineraries", itineraryRoutes);
app.use("/api/travel-tools", travelToolsRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/admin/analytics", dashboardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/notifications", notificationRoutes);

// Generated profile images are served through an authenticated static path.
app.use(
  "/uploads/profile-images",
  protect,
  requireOwnProfileImage,
  express.static(PROFILE_UPLOAD_DIR, {
    dotfiles: "deny",
    fallthrough: true,
    index: false,
    maxAge: "1d",
    immutable: true,
  })
);

// Export App
export default app;
