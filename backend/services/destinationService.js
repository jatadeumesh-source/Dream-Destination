import destinationModel from "../models/Destination.js";

function attachImages(destinations, images) {
  const grouped = new Map(destinations.map((destination) => [String(destination.id), []]));
  for (const image of images) grouped.get(String(image.destination_id))?.push(image);
  return destinations.map((destination) => ({ ...destination, images: grouped.get(String(destination.id)) || [] }));
}

export function createDestinationService(model = destinationModel) {
  return {
    async list(filters) {
      const [total, rows] = await Promise.all([
        model.countActiveDestinations(filters),
        model.getActiveDestinations(filters),
      ]);
      const images = await model.getImagesByDestinationIds(rows.map((row) => row.id));
      return {
        destinations: attachImages(rows, images),
        pagination: {
          page: filters.page, limit: filters.limit, total,
          totalPages: Math.ceil(total / filters.limit),
          hasNext: filters.page * filters.limit < total,
          hasPrevious: filters.page > 1,
        },
      };
    },
    async getById(id) {
      const destination = await model.getActiveDestinationById(id);
      if (!destination) return null;
      const images = await model.getImagesByDestinationIds([destination.id]);
      return attachImages([destination], images)[0];
    },
    async getBySlug(slug) {
      const destination = await model.getActiveDestinationBySlug(slug);
      if (!destination) return null;
      const images = await model.getImagesByDestinationIds([destination.id]);
      return attachImages([destination], images)[0];
    },
    async getAttractions(id) {
      const destination = await model.getActiveDestinationById(id);
      if (!destination) return null;
      return { destination_id: destination.id, attractions: await model.getActiveAttractionsByDestinationId(id) };
    },
  };
}

const destinationService = createDestinationService();
export default destinationService;
