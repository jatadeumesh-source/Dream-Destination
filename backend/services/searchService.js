import searchModel from "../models/Search.js";

export function createSearchService(model = searchModel) {
  return {
    async search(q, limit) {
      const [destinations, packages] = await Promise.all([
        model.searchActiveDestinations(q, limit),
        model.searchActivePackages(q, limit),
      ]);
      return {
        destinations: destinations.map((item) => ({ ...item, type: "destination" })),
        packages: packages.map((item) => ({ ...item, type: "package" })),
        total: destinations.length + packages.length,
      };
    },
  };
}

const searchService = createSearchService();
export default searchService;
