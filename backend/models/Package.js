import db from "../config/database.js";

const PACKAGE_COLUMNS = `p.id, p.name, p.slug, p.short_description, p.description,
  p.duration_days, p.duration_nights, p.price_per_person, p.max_people,
  p.package_image, p.featured, p.status, p.created_at, p.updated_at`;
const DESTINATION_COLUMNS = `d.id, d.state_id, d.name, d.slug, d.description,
  d.short_description, d.image_url, d.best_season, d.average_budget,
  d.latitude, d.longitude, d.featured, d.status, d.created_at`;

function buildWhere(filters = {}) {
  const clauses = ["p.status = 'active'"];
  const params = [];
  const ranges = [
    ["minPrice", "p.price_per_person >= ?"], ["maxPrice", "p.price_per_person <= ?"],
    ["minDays", "p.duration_days >= ?"], ["maxDays", "p.duration_days <= ?"],
    ["minNights", "p.duration_nights >= ?"], ["maxNights", "p.duration_nights <= ?"],
  ];
  for (const [key, clause] of ranges) {
    if (filters[key] !== null && filters[key] !== undefined) {
      clauses.push(clause);
      params.push(filters[key]);
    }
  }
  if (filters.destinationId) {
    clauses.push("EXISTS (SELECT 1 FROM package_destinations pd_filter JOIN destinations d_filter ON d_filter.id = pd_filter.destination_id AND d_filter.status = 'active' WHERE pd_filter.package_id = p.id AND pd_filter.destination_id = ?)");
    params.push(filters.destinationId);
  }
  if (filters.search) {
    const escaped = filters.search.replace(/[!%_]/g, (character) => `!${character}`);
    const term = `%${escaped}%`;
    clauses.push("(p.name LIKE ? ESCAPE '!' OR p.short_description LIKE ? ESCAPE '!' OR p.description LIKE ? ESCAPE '!')");
    params.push(term, term, term);
  }
  if (filters.featured !== null && filters.featured !== undefined) {
    clauses.push("p.featured = ?");
    params.push(filters.featured);
  }
  return { sql: clauses.join(" AND "), params };
}

export function createPackageModel(database = db) {
  return {
    async countActivePackages(filters) {
      const where = buildWhere(filters);
      const [rows] = await database.execute(`SELECT COUNT(*) AS total FROM packages p WHERE ${where.sql}`, where.params);
      return Number(rows[0]?.total || 0);
    },
    async getActivePackages(filters) {
      const where = buildWhere(filters);
      const [rows] = await database.execute(
        `SELECT ${PACKAGE_COLUMNS} FROM packages p WHERE ${where.sql} ORDER BY p.featured DESC, p.name ASC LIMIT ? OFFSET ?`,
        [...where.params, filters.limit, filters.offset]
      );
      return rows;
    },
    async getActivePackageById(id) {
      const [rows] = await database.execute(`SELECT ${PACKAGE_COLUMNS} FROM packages p WHERE p.id = ? AND p.status = 'active' LIMIT 1`, [id]);
      return rows[0] || null;
    },
    async getActivePackageBySlug(slug) {
      const [rows] = await database.execute(`SELECT ${PACKAGE_COLUMNS} FROM packages p WHERE p.slug = ? AND p.status = 'active' LIMIT 1`, [slug]);
      return rows[0] || null;
    },
    async getActiveDestinationsByPackageIds(packageIds) {
      if (!packageIds.length) return [];
      const placeholders = packageIds.map(() => "?").join(", ");
      const [rows] = await database.execute(
        `SELECT pd.package_id, ${DESTINATION_COLUMNS}
         FROM package_destinations pd
         JOIN packages p ON p.id = pd.package_id AND p.status = 'active'
         JOIN destinations d ON d.id = pd.destination_id AND d.status = 'active'
         WHERE pd.package_id IN (${placeholders})
         ORDER BY pd.package_id, d.name, d.id`,
        packageIds
      );
      return rows;
    },
    async getActivePackageExists(id) {
      const [rows] = await database.execute("SELECT id FROM packages WHERE id = ? AND status = 'active' LIMIT 1", [id]);
      return rows.length > 0;
    },
    async getActiveDestinationsForPackage(id) {
      const [rows] = await database.execute(
        `SELECT ${DESTINATION_COLUMNS}
         FROM package_destinations pd
         JOIN packages p ON p.id = pd.package_id AND p.status = 'active'
         JOIN destinations d ON d.id = pd.destination_id AND d.status = 'active'
         WHERE pd.package_id = ? ORDER BY d.name, d.id`,
        [id]
      );
      return rows;
    },
  };
}

const packageModel = createPackageModel();
export default packageModel;
