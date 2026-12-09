import express from "express";
import {
  createAddress,
  deleteAddress,
  getAddresses,
  getPreferences,
  getProfile,
  updateAddress,
  updatePreferences,
  updateProfile,
  uploadProfileImage,
} from "../controllers/profileController.js";
import { protect } from "../middleware/authMiddleware.js";
import { profileImageUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Every profile resource is scoped to the authenticated user from protect.
router.use(protect);

router.get("/", getProfile);
router.put("/", updateProfile);
router.post("/image", profileImageUpload, uploadProfileImage);

router.get("/addresses", getAddresses);
router.post("/addresses", createAddress);
router.put("/addresses/:id", updateAddress);
router.delete("/addresses/:id", deleteAddress);

router.get("/preferences", getPreferences);
router.put("/preferences", updatePreferences);

export default router;
