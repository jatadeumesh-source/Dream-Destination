import itineraryModel from "../models/Itinerary.js";

export function createItineraryService(model = itineraryModel) {
  return {
    create(userId, payload) { return model.create(userId, payload); },
    list(userId) { return model.list(userId); },
    getById(userId, id) { return model.getById(userId, id); },
    update(userId, id, payload) { return model.update(userId, id, payload); },
    delete(userId, id) { return model.delete(userId, id); },
  };
}

const itineraryService = createItineraryService();
export default itineraryService;
