import express from "express";
import {
  deleteAiConversation,
  generateTripPlan,
  getAiConversationMessages,
  listAiConversations,
  sendAssistantMessage,
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiChatLimiter, aiGenerationLimiter, aiReadLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();
router.use(protect);
router.post("/trip-planner/generate", aiGenerationLimiter, generateTripPlan);
router.post("/assistant/messages", aiChatLimiter, sendAssistantMessage);
router.get("/conversations", aiReadLimiter, listAiConversations);
router.get("/conversations/:id/messages", aiReadLimiter, getAiConversationMessages);
router.delete("/conversations/:id", aiReadLimiter, deleteAiConversation);

export default router;
