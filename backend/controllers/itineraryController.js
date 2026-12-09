import itineraryService from "../services/itineraryService.js";
import { parseAiResourceId, validateItineraryRequest } from "../validators/aiValidator.js";

function userIdFrom(req, res) {
  const userId = Number(req.user?.id);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return null;
  }
  return userId;
}

function reportFailure(operation, error, res) {
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
  return res.status(500).json({ success: false, message: "Unable to process itinerary" });
}

export function createItineraryController(service = itineraryService) {
  return {
    create: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const parsed = validateItineraryRequest(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try { return res.status(201).json({ success: true, itinerary: await service.create(userId, parsed.value) }); }
      catch (error) { return reportFailure("Create itinerary", error, res); }
    },
    list: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      try {
        const itineraries = await service.list(userId);
        return res.status(200).json({ success: true, itineraries, count: itineraries.length });
      } catch (error) { return reportFailure("List itineraries", error, res); }
    },
    getById: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const id = parseAiResourceId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid itinerary id" });
      try {
        const itinerary = await service.getById(userId, id);
        if (!itinerary) return res.status(404).json({ success: false, message: "Itinerary not found" });
        return res.status(200).json({ success: true, itinerary });
      } catch (error) { return reportFailure("Get itinerary", error, res); }
    },
    update: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const id = parseAiResourceId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid itinerary id" });
      const parsed = validateItineraryRequest(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const itinerary = await service.update(userId, id, parsed.value);
        if (!itinerary) return res.status(404).json({ success: false, message: "Itinerary not found" });
        return res.status(200).json({ success: true, itinerary });
      } catch (error) { return reportFailure("Update itinerary", error, res); }
    },
    delete: async (req, res) => {
      const userId = userIdFrom(req, res);
      if (userId === null) return;
      const id = parseAiResourceId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid itinerary id" });
      try {
        if (!(await service.delete(userId, id))) return res.status(404).json({ success: false, message: "Itinerary not found" });
        return res.status(200).json({ success: true, message: "Itinerary deleted" });
      } catch (error) { return reportFailure("Delete itinerary", error, res); }
    },
  };
}

const controller = createItineraryController();
export const createItinerary = controller.create;
export const listItineraries = controller.list;
export const getItineraryById = controller.getById;
export const updateItinerary = controller.update;
export const deleteItinerary = controller.delete;
