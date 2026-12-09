import db from "../config/database.js";

const TARGETS = Object.freeze({
  destination: { table: "destinations", column: "destination_id" },
  package: { table: "packages", column: "package_id" },
});

async function inTransaction(database, work) {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try { await connection.rollback(); } catch { /* Preserve the database failure that triggered rollback. */ }
    throw error;
  } finally {
    connection.release();
  }
}

function formatWishlistRow(row) {
  const destination = row.destination_id == null ? null : {
    id: row.destination_id,
    name: row.destination_name,
    slug: row.destination_slug,
    short_description: row.destination_short_description,
    image_url: row.destination_image_url,
    best_season: row.destination_best_season,
    average_budget: row.destination_average_budget,
    status: row.destination_status,
  };
  const packageItem = row.package_id == null ? null : {
    id: row.package_id,
    name: row.package_name,
    slug: row.package_slug,
    short_description: row.package_short_description,
    duration_days: row.duration_days,
    duration_nights: row.duration_nights,
    price_per_person: row.price_per_person,
    package_image: row.package_image,
    status: row.package_status,
  };
  return {
    id: row.id,
    destination_id: row.destination_id,
    package_id: row.package_id,
    created_at: row.created_at,
    destination,
    package: packageItem,
  };
}

export function createWishlistService(database = db) {
  return {
    async addItem(userId, itemType, itemId) {
      const target = TARGETS[itemType];
      if (!target) return { status: "invalid_item_type" };

      try {
        return await inTransaction(database, async (connection) => {
          // Serializes additions for this user across connections, even without a unique composite index.
          const [users] = await connection.execute(
            "SELECT id FROM users WHERE id = ? AND status = 'active' LIMIT 1 FOR UPDATE",
            [userId]
          );
          if (!users.length) return { status: "user_missing" };

          const [targets] = await connection.execute(
            `SELECT id FROM ${target.table} WHERE id = ? AND status = 'active' LIMIT 1 FOR UPDATE`,
            [itemId]
          );
          if (!targets.length) return { status: "item_missing" };

          const [duplicates] = await connection.execute(
            `SELECT id FROM wishlist_items WHERE user_id = ? AND ${target.column} = ? LIMIT 1`,
            [userId, itemId]
          );
          if (duplicates.length) return { status: "duplicate", item: duplicates[0] };

          const destinationId = itemType === "destination" ? itemId : null;
          const packageId = itemType === "package" ? itemId : null;
          const [result] = await connection.execute(
            "INSERT INTO wishlist_items (user_id, destination_id, package_id) VALUES (?, ?, ?)",
            [userId, destinationId, packageId]
          );
          const [items] = await connection.execute(
            `SELECT id, destination_id, package_id, created_at
             FROM wishlist_items WHERE id = ? AND user_id = ? LIMIT 1`,
            [result.insertId, userId]
          );
          return { status: "created", item: items[0] };
        });
      } catch (error) {
        if (["ER_NO_REFERENCED_ROW", "ER_NO_REFERENCED_ROW_2"].includes(error?.code)) {
          return { status: "item_missing" };
        }
        throw error;
      }
    },

    async getItems(userId) {
      const [rows] = await database.execute(
        `SELECT wi.id, wi.destination_id, wi.package_id, wi.created_at,
                d.name AS destination_name, d.slug AS destination_slug,
                d.short_description AS destination_short_description,
                d.image_url AS destination_image_url, d.best_season AS destination_best_season,
                d.average_budget AS destination_average_budget, d.status AS destination_status,
                p.name AS package_name, p.slug AS package_slug,
                p.short_description AS package_short_description,
                p.duration_days, p.duration_nights, p.price_per_person,
                p.package_image, p.status AS package_status
         FROM wishlist_items AS wi
         LEFT JOIN destinations AS d ON d.id = wi.destination_id
         LEFT JOIN packages AS p ON p.id = wi.package_id
         WHERE wi.user_id = ?
         ORDER BY wi.created_at DESC, wi.id DESC`,
        [userId]
      );
      return rows.map(formatWishlistRow);
    },

    async deleteItem(userId, wishlistItemId) {
      const [result] = await database.execute(
        "DELETE FROM wishlist_items WHERE id = ? AND user_id = ?",
        [wishlistItemId, userId]
      );
      return result.affectedRows > 0;
    },

    async checkItem(userId, itemType, itemId) {
      const target = TARGETS[itemType];
      if (!target) return { status: "invalid_item_type" };
      const [targets] = await database.execute(
        `SELECT id FROM ${target.table} WHERE id = ? AND status = 'active' LIMIT 1`,
        [itemId]
      );
      if (!targets.length) return { status: "item_missing" };
      const [items] = await database.execute(
        `SELECT id FROM wishlist_items WHERE user_id = ? AND ${target.column} = ? LIMIT 1`,
        [userId, itemId]
      );
      return { status: "ok", wishlisted: items.length > 0 };
    },
  };
}

const wishlistService = createWishlistService();
export default wishlistService;
