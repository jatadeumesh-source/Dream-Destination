import express from "express";
import {
  createItinerary,
  deleteItinerary,
  getItineraryById,
  listItineraries,
  updateItinerary,
} from "../controllers/itineraryController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiReadLimiter, itineraryWriteLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();
router.use(protect);
router.post("/", itineraryWriteLimiter, createItinerary);
router.get("/", aiReadLimiter, listItineraries);
router.get("/:id", aiReadLimiter, getItineraryById);
router.put("/:id", itineraryWriteLimiter, updateItinerary);
router.delete("/:id", itineraryWriteLimiter, deleteItinerary);

export default router;
