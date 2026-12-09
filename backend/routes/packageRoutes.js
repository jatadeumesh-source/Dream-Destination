import express from "express";
import {
  getFeaturedPackages,
  getPackageById,
  getPackageBySlug,
  getPackageDestinations,
  getPackages,
  searchPackages,
} from "../controllers/packageController.js";

const router = express.Router();

router.get("/featured", getFeaturedPackages);
router.get("/search", searchPackages);
router.get("/id/:id", getPackageById);
router.get("/slug/:slug", getPackageBySlug);
router.get("/:id/destinations", getPackageDestinations);
router.get("/", getPackages);

export default router;
