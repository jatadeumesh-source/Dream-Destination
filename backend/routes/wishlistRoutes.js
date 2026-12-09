import express from "express";
import {
  addWishlistItem,
  checkWishlistItem,
  getWishlist,
  removeWishlistItem,
} from "../controllers/wishlistController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(protect);

router.post("/", addWishlistItem);
router.get("/check", checkWishlistItem);
router.get("/", getWishlist);
router.delete("/:id", removeWishlistItem);

export default router;
