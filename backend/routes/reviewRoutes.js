import express from "express";
import {protect} from "../middleware/authMiddleware.js";
import {reviewWriteLimiter} from "../middleware/rateLimitMiddleware.js";
import {listReviews,getReview,listMyReviews,createReview,updateReview,deleteReview,markReviewHelpful,removeReviewHelpful} from "../controllers/reviewController.js";
const router=express.Router();const optionalProtect=(req,res,next)=>req.headers.authorization?protect(req,res,next):next();
router.get("/",listReviews);router.get("/mine",protect,listMyReviews);router.post("/",protect,reviewWriteLimiter,createReview);router.post("/:id/helpful",protect,reviewWriteLimiter,markReviewHelpful);router.delete("/:id/helpful",protect,reviewWriteLimiter,removeReviewHelpful);router.get("/:id",optionalProtect,getReview);router.put("/:id",protect,reviewWriteLimiter,updateReview);router.delete("/:id",protect,reviewWriteLimiter,deleteReview);
export default router;
