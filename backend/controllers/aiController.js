import aiTripPlannerService from "../services/aiTripPlannerService.js";
import aiAssistantService from "../services/aiAssistantService.js";
import { parseAiResourceId, validateAssistantRequest, validateTripRequest } from "../validators/aiValidator.js";

function userIdFrom(req, res) {
  const id = Number(req.user?.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return null;
  }
  return id;
}

function sendFailure(res, operation, error) {
  if (error?.name === "AiProviderError") {
    if (error.code !== "provider_not_configured") console.error(`${operation} failed`, error.code || error.name);
    return res.status(error.statusCode || 503).json({ success: false, message: error.statusCode === 503 ? "AI service is currently unavailable" : error.statusCode === 504 ? "AI service timed out" : "AI service returned an invalid response" });
  }
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
  if (error?.code === "invalid_ai_output") return res.status(502).json({ success: false, message: "AI service returned an invalid response" });
  return res.status(500).json({ success: false, message: "Unable to complete the AI request" });
}

export function createAiController({ tripPlanner = aiTripPlannerService, assistant = aiAssistantService } = {}) {
  return {
    generateTrip: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const parsed = validateTripRequest(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await tripPlanner.generate(userId, parsed.value);
        return res.status(201).json({ success: true, ...result });
      } catch (error) {
        return sendFailure(res, "Generate AI itinerary", error);
      }
    },
    sendMessage: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const parsed = validateAssistantRequest(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await assistant.sendMessage(userId, parsed.value.message, parsed.value.conversationId);
        if (result.status === "not_found") return res.status(404).json({ success: false, message: "Conversation not found" });
        return res.status(200).json({ success: true, ...result });
      } catch (error) {
        return sendFailure(res, "Send assistant message", error);
      }
    },
    listConversations: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      try {
        const conversations = await assistant.listConversations(userId);
        return res.status(200).json({ success: true, conversations });
      } catch (error) {
        return sendFailure(res, "List AI conversations", error);
      }
    },
    getConversationMessages: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const id = parseAiResourceId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid conversation id" });
      try {
        const messages = await assistant.getMessages(userId, id);
        if (!messages) return res.status(404).json({ success: false, message: "Conversation not found" });
        return res.status(200).json({ success: true, conversation_id: id, messages });
      } catch (error) {
        return sendFailure(res, "Get AI conversation", error);
      }
    },
    deleteConversation: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const id = parseAiResourceId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid conversation id" });
      try {
        const deleted = await assistant.deleteConversation(userId, id);
        if (!deleted) return res.status(404).json({ success: false, message: "Conversation not found" });
        return res.status(200).json({ success: true, message: "Conversation deleted" });
      } catch (error) {
        return sendFailure(res, "Delete AI conversation", error);
      }
    },
  };
}

const controller = createAiController();
export const generateTripPlan = controller.generateTrip;
export const sendAssistantMessage = controller.sendMessage;
export const listAiConversations = controller.listConversations;
export const getAiConversationMessages = controller.getConversationMessages;
export const deleteAiConversation = controller.deleteConversation;
