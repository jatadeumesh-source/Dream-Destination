import aiProvider from "./aiProvider.js";
import { validateGeneratedItinerary } from "../../validators/aiValidator.js";

const SYSTEM_PROMPT = `You are a travel planning assistant. Return only valid JSON with this shape: {"estimatedCost": number, "days": [{"title": string, "activities": [{"time": string, "title": string, "location": string, "type": string, "duration": string, "description": string, "estimatedCost": number}]}]}. Create exactly the requested number of days and 2 to 6 useful activities per day. Use the supplied active catalog facts when provided. Do not claim venue schedules, prices, safety conditions, availability, or other live facts that are not in the supplied data. When information is uncertain, keep descriptions general and say it should be verified. Respect the travel budget and preferences.`;

function parseStructuredContent(content) {
  try { return JSON.parse(content); } catch { return null; }
}

export function createAiTripPlanner(provider = aiProvider) {
  return {
    async generate(trip, context) {
      const response = await provider.complete([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: JSON.stringify({ trip: { ...trip, durationDays: Math.round((new Date(`${trip.endDate}T00:00:00.000Z`) - new Date(`${trip.startDate}T00:00:00.000Z`)) / 86400000) + 1 }, catalog_context: context }) },
      ]);
      if (Buffer.byteLength(response.content, "utf8") > 60000) {
        const error = new Error("AI provider returned an oversized itinerary");
        error.code = "invalid_ai_output";
        throw error;
      }
      const output = parseStructuredContent(response.content);
      if (!output) {
        const error = new Error("AI provider returned invalid itinerary JSON");
        error.code = "invalid_ai_output";
        throw error;
      }
      const validated = validateGeneratedItinerary(output, trip);
      if (validated.error) {
        const error = new Error("AI provider returned an invalid itinerary");
        error.code = "invalid_ai_output";
        throw error;
      }
      return { ...validated.value, usage: response.usage || null };
    },
  };
}

const aiTripPlanner = createAiTripPlanner();
export default aiTripPlanner;
