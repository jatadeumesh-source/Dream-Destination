import aiProvider from "./aiProvider.js";

const SYSTEM_PROMPT = "You are the Dream Destination travel assistant. Be accurate, practical, concise, and clear when information is uncertain. Do not claim to book, purchase, or verify live travel inventory. Do not present unverified prices, opening times, weather, or safety details as current facts.";

export function createAiAssistant(provider = aiProvider) {
  return {
    async reply(history, message) {
      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history.filter((item) => ["user", "assistant"].includes(item.sender)).map((item) => ({
          role: item.sender === "assistant" ? "assistant" : "user",
          content: item.message.slice(0, 4000),
        })),
        { role: "user", content: message },
      ];
      const response = await provider.complete(messages, { maxTokens: 1200 });
      if (!response.content.trim() || response.content.length > 8000) {
        const error = new Error("AI provider returned an invalid message");
        error.code = "invalid_ai_output";
        throw error;
      }
      return { text: response.content, usage: response.usage || null };
    },
  };
}

const aiAssistant = createAiAssistant();
export default aiAssistant;
