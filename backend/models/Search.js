import db from "../config/database.js";

function searchPattern(q) {
  return `%${q.replace(/[!%_]/g, (character) => `!${character}`)}%`;
}

export function createSearchModel(database = db) {
  return {
    async searchActiveDestinations(q, limit) {
      const pattern = searchPattern(q);
      const [rows] = await database.execute(
        `SELECT id, name, slug, image_url, short_description, description,
                COALESCE(short_description, description) AS search_description
         FROM destinations
         WHERE status = 'active'
           AND (name LIKE ? ESCAPE '!' OR short_description LIKE ? ESCAPE '!' OR description LIKE ? ESCAPE '!')
         ORDER BY name ASC, id ASC LIMIT ?`,
        [pattern, pattern, pattern, limit]
      );
      return rows.map(({ search_description: summary, ...item }) => ({ ...item, description: summary }));
    },
    async searchActivePackages(q, limit) {
      const pattern = searchPattern(q);
      const [rows] = await database.execute(
        `SELECT id, name, slug, package_image AS image_url, short_description, description,
                COALESCE(short_description, description) AS search_description,
                duration_days, duration_nights, price_per_person
         FROM packages
         WHERE status = 'active'
           AND (name LIKE ? ESCAPE '!' OR short_description LIKE ? ESCAPE '!' OR description LIKE ? ESCAPE '!')
         ORDER BY name ASC, id ASC LIMIT ?`,
        [pattern, pattern, pattern, limit]
      );
      return rows.map(({ search_description: summary, ...item }) => ({ ...item, description: summary }));
    },
  };
}

const searchModel = createSearchModel();
export default searchModel;
