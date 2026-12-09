import aiModel from "../models/AI.js";
import aiProvider from "./ai/aiProvider.js";
import aiAssistant from "./ai/aiAssistant.js";

export function createAiAssistantService({ model = aiModel, provider = aiProvider, assistant = aiAssistant } = {}) {
  return {
    async sendMessage(userId, message, conversationId = null) {
      let history = [];
      if (conversationId) {
        history = await model.getAssistantHistory(userId, conversationId, 12);
        if (!history) return { status: "not_found" };
      }
      provider.assertConfigured();
      const reply = await assistant.reply(history, message);
      const stored = await model.saveConversationTurn({
        userId,
        conversationId,
        type: "travel_assistant",
        title: message.slice(0, 200),
        userMessage: message,
        assistantMessage: reply.text,
        usage: reply.usage,
      });
      if (stored.status !== "saved") return { status: "not_found" };
      return {
        conversation_id: stored.conversationId,
        message: {
          id: stored.assistantMessage?.id,
          sender: "ai",
          text: reply.text,
          time: stored.assistantMessage?.created_at,
        },
      };
    },
    listConversations(userId) {
      return model.listConversations(userId);
    },
    getMessages(userId, conversationId) {
      return model.getConversationMessages(userId, conversationId, null, 100);
    },
    deleteConversation(userId, conversationId) {
      return model.deleteConversation(userId, conversationId);
    },
  };
}

const aiAssistantService = createAiAssistantService();
export default aiAssistantService;
