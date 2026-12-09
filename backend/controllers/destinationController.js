import destinationService from "../services/destinationService.js";
import {
  parseDestinationId,
  validateDestinationListQuery,
  validateDestinationSearchQuery,
  validateDestinationSlug,
  validateFeaturedQuery,
} from "../validators/destinationValidator.js";

function reportFailure(operation, error) {
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

export function createDestinationController(service = destinationService) {
  const listWith = (validator, forceFeatured = false) => async (req, res) => {
    const parsed = validator(req.query);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    const filters = { ...parsed.value };
    if (forceFeatured) filters.featured = 1;
    try {
      const result = await service.list(filters);
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      reportFailure("Get destinations", error);
      return res.status(500).json({ success: false, message: "Unable to fetch destinations" });
    }
  };

  const single = (lookup, param, validate) => async (req, res) => {
    const value = validate(req.params?.[param]);
    if (!value) return res.status(400).json({ success: false, message: `Invalid destination ${param}` });
    try {
      const destination = await service[lookup](value);
      if (!destination) return res.status(404).json({ success: false, message: "Destination not found" });
      return res.status(200).json({ success: true, destination });
    } catch (error) {
      reportFailure("Get destination", error);
      return res.status(500).json({ success: false, message: "Unable to fetch destination" });
    }
  };

  return {
    list: listWith(validateDestinationListQuery),
    featured: listWith(validateFeaturedQuery, true),
    search: listWith(validateDestinationSearchQuery),
    byId: single("getById", "id", parseDestinationId),
    bySlug: single("getBySlug", "slug", validateDestinationSlug),
    attractions: async (req, res) => {
      const id = parseDestinationId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid destination id" });
      try {
        const result = await service.getAttractions(id);
        if (!result) return res.status(404).json({ success: false, message: "Destination not found" });
        return res.status(200).json({ success: true, ...result, count: result.attractions.length });
      } catch (error) {
        reportFailure("Get destination attractions", error);
        return res.status(500).json({ success: false, message: "Unable to fetch attractions" });
      }
    },
  };
}

const controller = createDestinationController();
export const getDestinations = controller.list;
export const getFeaturedDestinations = controller.featured;
export const searchDestinations = controller.search;
export const getDestinationById = controller.byId;
export const getDestinationBySlug = controller.bySlug;
export const getDestinationAttractions = controller.attractions;
