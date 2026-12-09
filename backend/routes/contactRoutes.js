import express from "express";
import {createContactInquiry} from "../controllers/contactController.js";
import {contactSubmissionLimiter} from "../middleware/rateLimitMiddleware.js";
const router=express.Router();router.post("/",contactSubmissionLimiter,createContactInquiry);export default router;
