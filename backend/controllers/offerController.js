import offerService from "../services/offerService.js";
import { parseOfferId, validateOfferListQuery, validateOfferSearchQuery } from "../validators/offerValidator.js";

function logFailure(operation, error) {
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

export function createOfferController(service = offerService) {
  const list = (validator, search = false) => async (req, res) => {
    const parsed = validator(req.query);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    try {
      const result = search
        ? await service.search(parsed.value.q, parsed.value)
        : await service.list(parsed.value);
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      logFailure("Get offers", error);
      return res.status(500).json({ success: false, message: "Unable to fetch offers" });
    }
  };
  return {
    list: list(validateOfferListQuery),
    search: list(validateOfferSearchQuery, true),
    byId: async (req, res) => {
      const id = parseOfferId(req.params?.id);
      if (!id) return res.status(404).json({ success: false, message: "Offer not found" });
      try {
        const offer = await service.getById(id);
        if (!offer) return res.status(404).json({ success: false, message: "Offer not found" });
        return res.status(200).json({ success: true, offer });
      } catch (error) {
        logFailure("Get offer", error);
        return res.status(500).json({ success: false, message: "Unable to fetch offer" });
      }
    },
  };
}

const controller = createOfferController();
export const getOffers = controller.list;
export const searchOffers = controller.search;
export const getOfferById = controller.byId;
