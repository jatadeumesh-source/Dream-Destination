import offerModel from "../models/Offer.js";
import { calculateDiscountCents, fromCents, toCents } from "../utils/formatCurrency.js";

function formatOffer(row) {
  const { active_package_id: packageId, package_name: packageName, package_slug: packageSlug,
    package_image: packageImage, duration_days: durationDays, duration_nights: durationNights,
    price_per_person: price, ...offer } = row;
  const packageInfo = packageId === null || packageId === undefined ? null : {
    id: packageId,
    name: packageName,
    slug: packageSlug,
    image: packageImage,
    duration_days: durationDays,
    duration_nights: durationNights,
    price_per_person: price,
  };
  const originalCents = packageInfo ? toCents(price) : null;
  const discountCents = originalCents === null ? null : calculateDiscountCents(originalCents, offer.discount_type, offer.discount_value);
  return {
    ...offer,
    package: packageInfo,
    original_price: originalCents === null ? null : fromCents(originalCents),
    discount_amount: discountCents === null ? null : fromCents(discountCents),
    discounted_price: originalCents === null ? null : fromCents(originalCents - discountCents),
  };
}

export function createOfferService(model = offerModel) {
  const list = async (query) => {
    const [total, rows] = await Promise.all([
      model.countAvailableOffers(query.q),
      model.getAvailableOffers(query),
    ]);
    return {
      offers: rows.map(formatOffer),
      pagination: {
        page: query.page, limit: query.limit, total,
        totalPages: Math.ceil(total / query.limit),
        hasNext: query.page * query.limit < total,
        hasPrevious: query.page > 1,
      },
    };
  };
  return {
    list,
    async getById(id) {
      const row = await model.getAvailableOfferById(id);
      return row ? formatOffer(row) : null;
    },
    search: (q, query) => list({ ...query, q }),
  };
}

const offerService = createOfferService();
export default offerService;
