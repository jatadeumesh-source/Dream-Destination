import express from "express";
import {protect,authorize} from "../middleware/authMiddleware.js";
import {getAdminAnalyticsSummary,getAdminRevenueAnalytics,getAdminBookingAnalytics,getAdminPackageAnalytics,getAdminDestinationAnalytics,getAdminCustomerAnalytics,getAdminEnquiryAnalytics,getAdminReviewAnalytics} from "../controllers/dashboardController.js";
const router=express.Router();router.use(protect,authorize("admin","super_admin"));
router.get("/summary",getAdminAnalyticsSummary);router.get("/revenue",getAdminRevenueAnalytics);router.get("/bookings",getAdminBookingAnalytics);router.get("/packages",getAdminPackageAnalytics);router.get("/destinations",getAdminDestinationAnalytics);router.get("/customers",getAdminCustomerAnalytics);router.get("/enquiries",getAdminEnquiryAnalytics);router.get("/reviews",getAdminReviewAnalytics);
export default router;
