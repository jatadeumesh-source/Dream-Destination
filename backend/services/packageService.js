import packageModel from "../models/Package.js";

function attachDestinations(packages, destinationRows) {
  const grouped = new Map(packages.map((item) => [String(item.id), []]));
  for (const row of destinationRows) {
    const { package_id: packageId, ...destination } = row;
    grouped.get(String(packageId))?.push(destination);
  }
  return packages.map((item) => ({ ...item, destinations: grouped.get(String(item.id)) || [] }));
}

export function createPackageService(model = packageModel) {
  return {
    async list(filters) {
      const [total, rows] = await Promise.all([
        model.countActivePackages(filters),
        model.getActivePackages(filters),
      ]);
      const destinations = await model.getActiveDestinationsByPackageIds(rows.map((row) => row.id));
      return {
        packages: attachDestinations(rows, destinations),
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          totalPages: Math.ceil(total / filters.limit),
          hasNext: filters.page * filters.limit < total,
          hasPrevious: filters.page > 1,
        },
      };
    },
    async getById(id) {
      const item = await model.getActivePackageById(id);
      if (!item) return null;
      return attachDestinations([item], await model.getActiveDestinationsByPackageIds([item.id]))[0];
    },
    async getBySlug(slug) {
      const item = await model.getActivePackageBySlug(slug);
      if (!item) return null;
      return attachDestinations([item], await model.getActiveDestinationsByPackageIds([item.id]))[0];
    },
    async getDestinations(id) {
      if (!(await model.getActivePackageExists(id))) return null;
      return { package_id: id, destinations: await model.getActiveDestinationsForPackage(id) };
    },
  };
}

const packageService = createPackageService();
export default packageService;
