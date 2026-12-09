import searchService from "../services/searchService.js";
import { validateGlobalSearchQuery } from "../validators/searchValidator.js";

export function createSearchController(service = searchService) {
  return {
    search: async (req, res) => {
      const parsed = validateGlobalSearchQuery(req.query);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const results = await service.search(parsed.value.q, parsed.value.limit);
        return res.status(200).json({ success: true, query: parsed.value.q, ...results });
      } catch (error) {
        console.error("Global search failed", error?.code || error?.name || "unknown error");
        return res.status(500).json({ success: false, message: "Unable to search destinations and packages" });
      }
    },
  };
}

export const globalSearch = createSearchController().search;
