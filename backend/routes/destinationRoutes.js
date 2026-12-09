import express from "express";
import {
  getDestinationAttractions,
  getDestinationById,
  getDestinationBySlug,
  getDestinations,
  getFeaturedDestinations,
  searchDestinations,
} from "../controllers/destinationController.js";

const router = express.Router();

router.get("/featured", getFeaturedDestinations);
router.get("/search", searchDestinations);
router.get("/id/:id", getDestinationById);
router.get("/slug/:slug", getDestinationBySlug);
router.get("/:id/attractions", getDestinationAttractions);
router.get("/", getDestinations);

export default router;
