import db from "../config/database.js";

async function withTransaction(database, operation) {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try { await connection.rollback(); } catch { /* Preserve the original error. */ }
    throw error;
  } finally {
    connection.release();
  }
}

function sqlTime(value) {
  const match = /^(\d{2}:\d{2})(?::\d{2})?$/.exec(value);
  if (match) return `${match[1]}:00`;
  const ampm = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i.exec(value);
  if (!ampm) return null;
  let hour = Number(ampm[1]) % 12;
  if (ampm[3].toUpperCase() === "PM") hour += 12;
  return `${String(hour).padStart(2, "0")}:${ampm[2]}:00`;
}

function parseJson(value) {
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return null; }
}

function details(row) {
  if (!row) return null;
  const stored = parseJson(row.itinerary_data) || {};
  const preferences = parseJson(row.preferences) || {};
  return {
    id: row.id,
    saved_trip_id: row.saved_trip_id,
    title: row.title,
    total_estimated_cost: row.total_estimated_cost,
    created_at: row.created_at,
    trip: stored.trip || {
      destination: row.destination,
      startDate: row.start_date,
      endDate: row.end_date,
      travelers: row.travellers,
      budget: row.budget,
      ...preferences,
    },
    days: Array.isArray(stored.days) ? stored.days : [],
  };
}

async function insertDays(connection, itineraryId, days) {
  for (const [dayIndex, day] of days.entries()) {
    const [dayResult] = await connection.execute(
      "INSERT INTO itinerary_days (itinerary_id, day_number, title, description) VALUES (?, ?, ?, ?)",
      [itineraryId, dayIndex + 1, day.title, day.description || null]
    );
    for (const [activityIndex, activity] of day.activities.entries()) {
      await connection.execute(
        `INSERT INTO itinerary_items
          (day_id, attraction_id, activity_name, description, start_time, end_time, estimated_cost, latitude, longitude, sort_order)
         VALUES (?, NULL, ?, ?, ?, NULL, ?, NULL, NULL, ?)`,
        [dayResult.insertId, activity.title, activity.description || null, sqlTime(activity.time), activity.estimatedCost || "0.00", activityIndex]
      );
    }
  }
}

const OWNED_SELECT = `SELECT it.id, it.saved_trip_id, it.title, it.total_estimated_cost,
  it.itinerary_data, it.created_at, st.origin, st.destination,
  st.start_date, st.end_date, st.travellers, st.budget, st.preferences
  FROM trip_itineraries it JOIN saved_trips st ON st.id = it.saved_trip_id
  WHERE it.id = ? AND it.user_id = ? AND st.user_id = ?`;

export function createItineraryModel(database = db) {
  return {
    async create(userId, payload) {
      return withTransaction(database, async (connection) => {
        const { trip, days, totalEstimatedCost } = payload;
        const title = `Trip to ${trip.destination}`.slice(0, 180);
        const preferences = { travelStyle: trip.travelStyle, interests: trip.interests, transport: trip.transport };
        const [saved] = await connection.execute(
          `INSERT INTO saved_trips (user_id, title, origin, destination, start_date, end_date, travellers, budget, preferences, status)
           VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, 'saved')`,
          [userId, title, trip.destination, trip.startDate, trip.endDate, trip.travelers, trip.budget, JSON.stringify(preferences)]
        );
        const [itinerary] = await connection.execute(
          `INSERT INTO trip_itineraries (saved_trip_id, user_id, title, total_estimated_cost, itinerary_data)
           VALUES (?, ?, ?, ?, ?)`,
          [saved.insertId, userId, title, totalEstimatedCost, JSON.stringify({ trip, days })]
        );
        await insertDays(connection, itinerary.insertId, days);
        return { id: itinerary.insertId, saved_trip_id: saved.insertId, title, total_estimated_cost: totalEstimatedCost, trip, days };
      });
    },

    async list(userId) {
      const [rows] = await database.execute(
        `SELECT it.id, it.saved_trip_id, it.title, it.total_estimated_cost, it.created_at,
                st.destination, st.start_date, st.end_date, st.travellers, st.budget, st.preferences
         FROM trip_itineraries it JOIN saved_trips st ON st.id = it.saved_trip_id
         WHERE it.user_id = ? AND st.user_id = ? ORDER BY it.created_at DESC, it.id DESC LIMIT 100`,
        [userId, userId]
      );
      return rows.map((row) => {
        const preferences = parseJson(row.preferences) || {};
        return {
          id: row.id,
          saved_trip_id: row.saved_trip_id,
          title: row.title,
          destination: row.destination,
          startDate: row.start_date,
          endDate: row.end_date,
          travelers: row.travellers,
          budget: row.budget,
          travelStyle: preferences.travelStyle || null,
          interests: preferences.interests || [],
          transport: preferences.transport || null,
          totalEstimatedCost: row.total_estimated_cost,
          savedAt: row.created_at,
        };
      });
    },

    async getById(userId, itineraryId) {
      const [rows] = await database.execute(OWNED_SELECT, [itineraryId, userId, userId]);
      return details(rows[0]);
    },

    async update(userId, itineraryId, payload) {
      return withTransaction(database, async (connection) => {
        const [rows] = await connection.execute(`${OWNED_SELECT} FOR UPDATE`, [itineraryId, userId, userId]);
        if (!rows.length) return null;
        let savedTripId = rows[0].saved_trip_id;
        const { trip, days, totalEstimatedCost } = payload;
        const title = `Trip to ${trip.destination}`.slice(0, 180);
        const preferences = { travelStyle: trip.travelStyle, interests: trip.interests, transport: trip.transport };
        const [references] = await connection.execute("SELECT COUNT(*) AS total FROM trip_itineraries WHERE saved_trip_id = ?", [savedTripId]);
        if (Number(references[0]?.total || 0) > 1) {
          const [replacement] = await connection.execute(
            `INSERT INTO saved_trips (user_id, title, origin, destination, start_date, end_date, travellers, budget, preferences, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'saved')`,
            [userId, title, rows[0].origin, trip.destination, trip.startDate, trip.endDate, trip.travelers, trip.budget, JSON.stringify(preferences)]
          );
          savedTripId = replacement.insertId;
        } else {
          await connection.execute(
            `UPDATE saved_trips SET title = ?, destination = ?, start_date = ?, end_date = ?, travellers = ?, budget = ?, preferences = ?
             WHERE id = ? AND user_id = ?`,
            [title, trip.destination, trip.startDate, trip.endDate, trip.travelers, trip.budget, JSON.stringify(preferences), savedTripId, userId]
          );
        }
        await connection.execute(
          `UPDATE trip_itineraries SET saved_trip_id = ?, title = ?, total_estimated_cost = ?, itinerary_data = ?
           WHERE id = ? AND saved_trip_id = ? AND user_id = ?`,
          [savedTripId, title, totalEstimatedCost, JSON.stringify({ trip, days }), itineraryId, rows[0].saved_trip_id, userId]
        );
        await connection.execute(
          "DELETE FROM itinerary_items WHERE day_id IN (SELECT id FROM itinerary_days WHERE itinerary_id = ?)",
          [itineraryId]
        );
        await connection.execute("DELETE FROM itinerary_days WHERE itinerary_id = ?", [itineraryId]);
        await insertDays(connection, itineraryId, days);
        return { id: itineraryId, saved_trip_id: savedTripId, title, total_estimated_cost: totalEstimatedCost, trip, days };
      });
    },

    async delete(userId, itineraryId) {
      return withTransaction(database, async (connection) => {
        const [rows] = await connection.execute(`${OWNED_SELECT} FOR UPDATE`, [itineraryId, userId, userId]);
        if (!rows.length) return false;
        const savedTripId = rows[0].saved_trip_id;
        await connection.execute(
          "DELETE FROM itinerary_items WHERE day_id IN (SELECT id FROM itinerary_days WHERE itinerary_id = ?)",
          [itineraryId]
        );
        await connection.execute("DELETE FROM itinerary_days WHERE itinerary_id = ?", [itineraryId]);
        await connection.execute("DELETE FROM trip_itineraries WHERE id = ? AND user_id = ?", [itineraryId, userId]);
        const [remaining] = await connection.execute("SELECT COUNT(*) AS total FROM trip_itineraries WHERE saved_trip_id = ?", [savedTripId]);
        if (Number(remaining[0]?.total || 0) === 0) {
          await connection.execute("DELETE FROM saved_trips WHERE id = ? AND user_id = ?", [savedTripId, userId]);
        }
        return true;
      });
    },
  };
}

const itineraryModel = createItineraryModel();
export default itineraryModel;
