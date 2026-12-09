import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { createBooking, listBookings, getBooking, trackBooking, updateBookingTravellers, requestBookingCancellation, listBookingCancellations, adminListBookings, decideBookingCancellation } from "../controllers/bookingController.js";

const router=express.Router();
router.use(protect);
router.get("/admin",authorize("admin","super_admin"),adminListBookings);
router.get("/code/:code/tracking",trackBooking);
router.post("/",createBooking);
router.get("/",listBookings);
router.get("/:id",getBooking);
router.put("/:id/travellers",updateBookingTravellers);
router.post("/:id/cancellation-requests",requestBookingCancellation);
router.get("/:id/cancellation-requests",listBookingCancellations);
router.patch("/cancellation-requests/:id",authorize("admin","super_admin"),decideBookingCancellation);
export default router;
