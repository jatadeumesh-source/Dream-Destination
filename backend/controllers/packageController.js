import packageService from "../services/packageService.js";
import {
  parsePackageId,
  validateFeaturedPackageQuery,
  validatePackageListQuery,
  validatePackageSearchQuery,
  validatePackageSlug,
} from "../validators/packageValidator.js";

function reportFailure(operation, error) {
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

export function createPackageController(service = packageService) {
  const listWith = (validator, featured = false) => async (req, res) => {
    const parsed = validator(req.query);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    const filters = { ...parsed.value };
    if (featured) filters.featured = 1;
    try {
      const result = await service.list(filters);
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      reportFailure("Get packages", error);
      return res.status(500).json({ success: false, message: "Unable to fetch packages" });
    }
  };

  const detail = (lookup, param, validator) => async (req, res) => {
    const value = validator(req.params?.[param]);
    if (!value) return res.status(400).json({ success: false, message: `Invalid package ${param}` });
    try {
      const item = await service[lookup](value);
      if (!item) return res.status(404).json({ success: false, message: "Package not found" });
      return res.status(200).json({ success: true, package: item });
    } catch (error) {
      reportFailure("Get package", error);
      return res.status(500).json({ success: false, message: "Unable to fetch package" });
    }
  };

  return {
    list: listWith(validatePackageListQuery),
    featured: listWith(validateFeaturedPackageQuery, true),
    search: listWith(validatePackageSearchQuery),
    byId: detail("getById", "id", parsePackageId),
    bySlug: detail("getBySlug", "slug", validatePackageSlug),
    destinations: async (req, res) => {
      const id = parsePackageId(req.params?.id);
      if (!id) return res.status(400).json({ success: false, message: "Invalid package id" });
      try {
        const result = await service.getDestinations(id);
        if (!result) return res.status(404).json({ success: false, message: "Package not found" });
        return res.status(200).json({ success: true, ...result, count: result.destinations.length });
      } catch (error) {
        reportFailure("Get package destinations", error);
        return res.status(500).json({ success: false, message: "Unable to fetch package destinations" });
      }
    },
  };
}

const controller = createPackageController();
export const getPackages = controller.list;
export const getFeaturedPackages = controller.featured;
export const searchPackages = controller.search;
export const getPackageById = controller.byId;
export const getPackageBySlug = controller.bySlug;
export const getPackageDestinations = controller.destinations;
