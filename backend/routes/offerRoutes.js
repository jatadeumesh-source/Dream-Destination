import express from "express";
import { getOfferById, getOffers, searchOffers } from "../controllers/offerController.js";

const router = express.Router();
router.get("/search", searchOffers);
router.get("/", getOffers);
router.get("/:id", getOfferById);

export default router;
