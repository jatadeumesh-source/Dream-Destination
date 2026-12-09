import aiModel from "../models/AI.js";
import aiProvider from "./ai/aiProvider.js";
import aiTripPlanner from "./ai/aiTripPlanner.js";

export function createAiTripPlannerService({ model = aiModel, provider = aiProvider, planner = aiTripPlanner } = {}) {
  return {
    async generate(userId, trip) {
      provider.assertConfigured();
      const context = await model.getPlanningContext(trip.destination);
      const plan = await planner.generate(trip, context);
      const assistantPayload = { trip, days: plan.days, estimatedCost: plan.estimatedCost };
      const saved = await model.saveConversationTurn({
        userId,
        type: "trip_planner",
        title: `Trip plan: ${trip.destination}`,
        userMessage: `Generate a trip plan for ${trip.destination}`,
        assistantMessage: JSON.stringify(assistantPayload),
        userExtraData: trip,
        assistantExtraData: { estimatedCost: plan.estimatedCost, days: plan.days.length },
        usage: plan.usage,
      });
      return {
        conversation_id: saved.conversationId,
        trip,
        days: plan.days,
        estimatedCost: plan.estimatedCost,
      };
    },
  };
}

const aiTripPlannerService = createAiTripPlannerService();
export default aiTripPlannerService;
