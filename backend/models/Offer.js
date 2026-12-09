import db from "../config/database.js";

const OFFER_COLUMNS = `o.id, o.package_id, o.title, o.description, o.discount_type,
  o.discount_value, o.banner_image, o.start_date, o.end_date, o.status, o.created_at,
  p.id AS active_package_id, p.name AS package_name, p.slug AS package_slug,
  p.package_image, p.duration_days, p.duration_nights, p.price_per_person`;

function buildWhere(q) {
  const clauses = [
    "o.status = 'active'",
    "(o.start_date IS NULL OR o.start_date <= CURRENT_TIMESTAMP)",
    "(o.end_date IS NULL OR o.end_date >= CURRENT_TIMESTAMP)",
  ];
  const params = [];
  if (q) {
    const escaped = q.replace(/[!%_]/g, (character) => `!${character}`);
    const pattern = `%${escaped}%`;
    clauses.push("(o.title LIKE ? ESCAPE '!' OR o.description LIKE ? ESCAPE '!')");
    params.push(pattern, pattern);
  }
  return { sql: clauses.join(" AND "), params };
}

export function createOfferModel(database = db) {
  return {
    async countAvailableOffers(q = null) {
      const where = buildWhere(q);
      const [rows] = await database.execute(`SELECT COUNT(*) AS total FROM offers o WHERE ${where.sql}`, where.params);
      return Number(rows[0]?.total || 0);
    },
    async getAvailableOffers({ q = null, limit, offset }) {
      const where = buildWhere(q);
      const [rows] = await database.execute(
        `SELECT ${OFFER_COLUMNS}
         FROM offers o
         LEFT JOIN packages p ON p.id = o.package_id AND p.status = 'active'
         WHERE ${where.sql}
         ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`,
        [...where.params, limit, offset]
      );
      return rows;
    },
    async getAvailableOfferById(id) {
      const where = buildWhere();
      const [rows] = await database.execute(
        `SELECT ${OFFER_COLUMNS}
         FROM offers o
         LEFT JOIN packages p ON p.id = o.package_id AND p.status = 'active'
         WHERE o.id = ? AND ${where.sql} LIMIT 1`,
        [id, ...where.params]
      );
      return rows[0] || null;
    },
  };
}

const offerModel = createOfferModel();
export default offerModel;
