import express from "express";
import { protect,authorize } from "../middleware/authMiddleware.js";
import { createPaymentOrder,verifyPayment,listPayments,getPayment,adminListPayments,refundPayment,razorpayWebhook } from "../controllers/paymentController.js";
import { paymentOrderLimiter,paymentVerifyLimiter,paymentRefundLimiter } from "../middleware/rateLimitMiddleware.js";
export { razorpayWebhook } from "../controllers/paymentController.js";

const router=express.Router();
router.use(protect);
router.post("/orders",paymentOrderLimiter,createPaymentOrder);
router.post("/verify",paymentVerifyLimiter,verifyPayment);
router.get("/admin",authorize("admin","super_admin"),adminListPayments);
router.get("/",listPayments);
router.get("/:id",getPayment);
router.post("/:id/refunds",authorize("admin","super_admin"),paymentRefundLimiter,refundPayment);
export default router;
