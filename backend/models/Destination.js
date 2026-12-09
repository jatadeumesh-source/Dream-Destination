import db from "../config/database.js";

const DESTINATION_COLUMNS = `d.id, d.state_id, d.name, d.slug, d.description,
  d.short_description, d.image_url, d.best_season, d.average_budget,
  d.latitude, d.longitude, d.featured, d.status, d.created_at,
  s.state_name, s.state_slug`;

function buildWhere(filters = {}) {
  const clauses = ["d.status = 'active'"];
  const params = [];
  if (filters.stateId) { clauses.push("d.state_id = ?"); params.push(filters.stateId); }
  if (filters.featured !== null && filters.featured !== undefined) { clauses.push("d.featured = ?"); params.push(filters.featured); }
  if (filters.search) {
    const escaped = filters.search.replace(/[!%_]/g, (character) => `!${character}`);
    const term = `%${escaped}%`;
    clauses.push("(d.name LIKE ? ESCAPE '!' OR d.description LIKE ? ESCAPE '!' OR d.short_description LIKE ? ESCAPE '!' OR s.state_name LIKE ? ESCAPE '!')");
    params.push(term, term, term, term);
  }
  return { sql: clauses.join(" AND "), params };
}

export function createDestinationModel(database = db) {
  return {
    async countActiveDestinations(filters) {
      const where = buildWhere(filters);
      const [rows] = await database.execute(
        `SELECT COUNT(*) AS total FROM destinations d JOIN states s ON s.id = d.state_id WHERE ${where.sql}`,
        where.params
      );
      return Number(rows[0]?.total || 0);
    },
    async getActiveDestinations(filters) {
      const where = buildWhere(filters);
      const [rows] = await database.execute(
        `SELECT ${DESTINATION_COLUMNS} FROM destinations d JOIN states s ON s.id = d.state_id WHERE ${where.sql} ORDER BY d.featured DESC, d.name ASC LIMIT ? OFFSET ?`,
        [...where.params, filters.limit, filters.offset]
      );
      return rows;
    },
    async getActiveDestinationById(id) {
      const [rows] = await database.execute(
        `SELECT ${DESTINATION_COLUMNS} FROM destinations d JOIN states s ON s.id = d.state_id WHERE d.id = ? AND d.status = 'active' LIMIT 1`,
        [id]
      );
      return rows[0] || null;
    },
    async getActiveDestinationBySlug(slug) {
      const [rows] = await database.execute(
        `SELECT ${DESTINATION_COLUMNS} FROM destinations d JOIN states s ON s.id = d.state_id WHERE d.slug = ? AND d.status = 'active' LIMIT 1`,
        [slug]
      );
      return rows[0] || null;
    },
    async getImagesByDestinationIds(ids) {
      if (!ids.length) return [];
      const placeholders = ids.map(() => "?").join(", ");
      const [rows] = await database.execute(
        `SELECT id, destination_id, image_url, caption, sort_order FROM destination_images WHERE destination_id IN (${placeholders}) ORDER BY destination_id, sort_order, id`,
        ids
      );
      return rows;
    },
    async getActiveAttractionsByDestinationId(id) {
      const [rows] = await database.execute(
        `SELECT id, destination_id, name, slug, description, image_url, entry_fee, opening_time, closing_time, latitude, longitude, status FROM attractions WHERE destination_id = ? AND status = 'active' ORDER BY name ASC, id ASC`,
        [id]
      );
      return rows;
    },
  };
}

const destinationModel = createDestinationModel();
export default destinationModel;
