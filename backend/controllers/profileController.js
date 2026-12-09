import db from "../config/database.js";
import {
  PROFILE_IMAGE_URL_PREFIX,
  PROFILE_UPLOAD_DIR,
  removeManagedProfileImage,
  storeProfileImage,
} from "../middleware/uploadMiddleware.js";
import {
  parseResourceId,
  validateAddress,
  validatePreferences,
  validateProfileUpdate,
} from "../validators/userValidator.js";

const PROFILE_COLUMNS = `id, full_name, email, phone, profile_image, role, status,
  email_verified, created_at, updated_at`;
const ADDRESS_COLUMNS = "id, address_line, city, state, postal_code, country, is_default, created_at";
const PREFERENCE_FIELDS = [
  "preferred_travel_type", "preferred_budget", "preferred_destination",
  "preferred_activities", "dietary_preferences", "other_preferences",
];

function safeProfile(user) {
  if (!user) return null;
  return {
    id: Number(user.id),
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    profile_image: user.profile_image,
    role: user.role,
    status: user.status,
    email_verified: Boolean(user.email_verified),
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}

function parseActivities(value) {
  if (value == null || Array.isArray(value)) return value;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function logProfileFailure(operation, error) {
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

async function getConnection(database) {
  return database.getConnection();
}

export function createProfileHandlers(database = db, { uploadDirectory = PROFILE_UPLOAD_DIR } = {}) {
  const getProfile = async (req, res) => {
    try {
      const [rows] = await database.execute(
        `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
        [req.user.id]
      );
      if (!rows.length) return res.status(404).json({ success: false, message: "Profile not found" });
      return res.status(200).json({ success: true, profile: safeProfile(rows[0]) });
    } catch (error) {
      logProfileFailure("Get profile", error);
      return res.status(500).json({ success: false, message: "Unable to fetch profile" });
    }
  };

  const requireOwnProfileImage = async (req, res, next) => {
    const filename = String(req.path || "").replace(/^\//, "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(filename)) {
      return res.status(404).json({ success: false, message: "Profile image not found" });
    }
    try {
      const [rows] = await database.execute(
        "SELECT id FROM users WHERE id = ? AND profile_image = ? LIMIT 1",
        [req.user.id, `${PROFILE_IMAGE_URL_PREFIX}${filename}`]
      );
      if (!rows.length) return res.status(404).json({ success: false, message: "Profile image not found" });
      return next();
    } catch (error) {
      logProfileFailure("Authorize profile image", error);
      return res.status(500).json({ success: false, message: "Unable to fetch profile image" });
    }
  };

  const updateProfile = async (req, res) => {
    const validated = validateProfileUpdate(req.body);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    const updates = validated.value;
    try {
      if (updates.phone) {
        const digits = updates.phone.replace(/^\+/, "");
        const [matches] = await database.execute(
          `SELECT id FROM users
           WHERE id <> ? AND phone IS NOT NULL
             AND (phone = ? OR REGEXP_REPLACE(phone, '[^0-9]', '') = ?)
           LIMIT 1`,
          [req.user.id, updates.phone, digits]
        );
        if (matches.length) return res.status(409).json({ success: false, message: "Phone number is already in use" });
      }

      const fields = Object.keys(updates);
      const assignments = fields.map((field) => `${field} = ?`).join(", ");
      try {
        await database.execute(
          `UPDATE users SET ${assignments}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [...fields.map((field) => updates[field]), req.user.id]
        );
      } catch (error) {
        if (error?.code === "ER_DUP_ENTRY") return res.status(409).json({ success: false, message: "Phone number is already in use" });
        throw error;
      }
      const [rows] = await database.execute(
        `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
        [req.user.id]
      );
      if (!rows.length) return res.status(404).json({ success: false, message: "Profile not found" });
      return res.status(200).json({ success: true, message: "Profile updated", profile: safeProfile(rows[0]) });
    } catch (error) {
      logProfileFailure("Update profile", error);
      return res.status(500).json({ success: false, message: "Unable to update profile" });
    }
  };

  const uploadProfileImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: "Select an image to upload" });
    let image;
    try {
      image = await storeProfileImage(req.file, uploadDirectory);
    } catch (error) {
      if (error.statusCode === 415) return res.status(415).json({ success: false, message: error.message });
      logProfileFailure("Store profile image", error);
      return res.status(500).json({ success: false, message: "Unable to store profile image" });
    }

    let connection;
    let oldImage = null;
    try {
      connection = await getConnection(database);
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        "SELECT profile_image FROM users WHERE id = ? LIMIT 1 FOR UPDATE",
        [req.user.id]
      );
      if (!rows.length) {
        await connection.rollback();
        await removeManagedProfileImage(image.publicPath, uploadDirectory);
        return res.status(404).json({ success: false, message: "Profile not found" });
      }
      oldImage = rows[0].profile_image;
      await connection.execute(
        "UPDATE users SET profile_image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [image.publicPath, req.user.id]
      );
      await connection.commit();
    } catch (error) {
      if (connection) {
        try { await connection.rollback(); } catch { /* Preserve the original database failure. */ }
      }
      try { await removeManagedProfileImage(image.publicPath, uploadDirectory); } catch { /* Avoid exposing filesystem details. */ }
      logProfileFailure("Update profile image", error);
      return res.status(500).json({ success: false, message: "Unable to update profile image" });
    } finally {
      connection?.release();
    }

    if (oldImage && oldImage !== image.publicPath) {
      try { await removeManagedProfileImage(oldImage, uploadDirectory); }
      catch (error) { logProfileFailure("Remove replaced profile image", error); }
    }
    return res.status(200).json({ success: true, message: "Profile image updated", profile_image: image.publicPath });
  };

  const getAddresses = async (req, res) => {
    try {
      const [rows] = await database.execute(
        `SELECT ${ADDRESS_COLUMNS} FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC, id DESC`,
        [req.user.id]
      );
      return res.status(200).json({ success: true, addresses: rows });
    } catch (error) {
      logProfileFailure("Get addresses", error);
      return res.status(500).json({ success: false, message: "Unable to fetch addresses" });
    }
  };

  const createAddress = async (req, res) => {
    const validated = validateAddress(req.body);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    const address = {
      address_line: validated.value.address_line,
      city: validated.value.city ?? null,
      state: validated.value.state ?? null,
      postal_code: validated.value.postal_code ?? null,
      country: Object.hasOwn(validated.value, "country") ? validated.value.country : "India",
      is_default: validated.value.is_default ?? 0,
    };
    let connection;
    try {
      connection = await getConnection(database);
      await connection.beginTransaction();
      if (address.is_default) {
        await connection.execute("UPDATE user_addresses SET is_default = 0 WHERE user_id = ?", [req.user.id]);
      }
      const [result] = await connection.execute(
        `INSERT INTO user_addresses (user_id, address_line, city, state, postal_code, country, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, address.address_line, address.city, address.state, address.postal_code, address.country, address.is_default]
      );
      const [rows] = await connection.execute(
        `SELECT ${ADDRESS_COLUMNS} FROM user_addresses WHERE id = ? AND user_id = ? LIMIT 1`,
        [result.insertId, req.user.id]
      );
      await connection.commit();
      return res.status(201).json({ success: true, address: rows[0] });
    } catch (error) {
      if (connection) {
        try { await connection.rollback(); } catch { /* Preserve the original database failure. */ }
      }
      logProfileFailure("Create address", error);
      return res.status(500).json({ success: false, message: "Unable to save address" });
    } finally {
      connection?.release();
    }
  };

  const updateAddress = async (req, res) => {
    const addressId = parseResourceId(req.params.id);
    if (!addressId) return res.status(400).json({ success: false, message: "Address id must be a positive integer" });
    const validated = validateAddress(req.body, { partial: true });
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    const updates = validated.value;
    const fields = Object.keys(updates);
    const assignments = fields.map((field) => `${field} = ?`).join(", ");
    let connection;
    try {
      connection = await getConnection(database);
      await connection.beginTransaction();
      const [owned] = await connection.execute(
        "SELECT id FROM user_addresses WHERE id = ? AND user_id = ? LIMIT 1 FOR UPDATE",
        [addressId, req.user.id]
      );
      if (!owned.length) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: "Address not found" });
      }
      if (updates.is_default === 1) {
        await connection.execute("UPDATE user_addresses SET is_default = 0 WHERE user_id = ?", [req.user.id]);
      }
      await connection.execute(
        `UPDATE user_addresses SET ${assignments} WHERE id = ? AND user_id = ?`,
        [...fields.map((field) => updates[field]), addressId, req.user.id]
      );
      const [rows] = await connection.execute(
        `SELECT ${ADDRESS_COLUMNS} FROM user_addresses WHERE id = ? AND user_id = ? LIMIT 1`,
        [addressId, req.user.id]
      );
      await connection.commit();
      return res.status(200).json({ success: true, address: rows[0] });
    } catch (error) {
      if (connection) {
        try { await connection.rollback(); } catch { /* Preserve the original database failure. */ }
      }
      logProfileFailure("Update address", error);
      return res.status(500).json({ success: false, message: "Unable to update address" });
    } finally {
      connection?.release();
    }
  };

  const deleteAddress = async (req, res) => {
    const addressId = parseResourceId(req.params.id);
    if (!addressId) return res.status(400).json({ success: false, message: "Address id must be a positive integer" });
    try {
      const [result] = await database.execute(
        "DELETE FROM user_addresses WHERE id = ? AND user_id = ?",
        [addressId, req.user.id]
      );
      if (!result.affectedRows) return res.status(404).json({ success: false, message: "Address not found" });
      return res.status(200).json({ success: true, message: "Address deleted" });
    } catch (error) {
      logProfileFailure("Delete address", error);
      return res.status(500).json({ success: false, message: "Unable to delete address" });
    }
  };

  const getPreferences = async (req, res) => {
    try {
      const [rows] = await database.execute(
        `SELECT id, user_id, ${PREFERENCE_FIELDS.join(", ")}, created_at, updated_at
         FROM user_preferences WHERE user_id = ? LIMIT 1`,
        [req.user.id]
      );
      if (!rows.length) return res.status(200).json({ success: true, preferences: null });
      return res.status(200).json({ success: true, preferences: { ...rows[0], user_id: Number(rows[0].user_id), preferred_activities: parseActivities(rows[0].preferred_activities) } });
    } catch (error) {
      logProfileFailure("Get preferences", error);
      return res.status(500).json({ success: false, message: "Unable to fetch preferences" });
    }
  };

  const updatePreferences = async (req, res) => {
    const validated = validatePreferences(req.body);
    if (validated.error) return res.status(400).json({ success: false, message: validated.error });
    let connection;
    try {
      connection = await getConnection(database);
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        `SELECT ${PREFERENCE_FIELDS.join(", ")} FROM user_preferences WHERE user_id = ? LIMIT 1 FOR UPDATE`,
        [req.user.id]
      );
      const current = rows[0] || {};
      const values = Object.fromEntries(PREFERENCE_FIELDS.map((field) => [field, Object.hasOwn(validated.value, field) ? validated.value[field] : (field === "preferred_activities" ? parseActivities(current[field]) : current[field] ?? null)]));
      const parameters = [
        req.user.id,
        values.preferred_travel_type,
        values.preferred_budget,
        values.preferred_destination,
        values.preferred_activities == null ? null : JSON.stringify(values.preferred_activities),
        values.dietary_preferences,
        values.other_preferences,
      ];
      await connection.execute(
        `INSERT INTO user_preferences
           (user_id, preferred_travel_type, preferred_budget, preferred_destination, preferred_activities, dietary_preferences, other_preferences)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           preferred_travel_type = VALUES(preferred_travel_type),
           preferred_budget = VALUES(preferred_budget),
           preferred_destination = VALUES(preferred_destination),
           preferred_activities = VALUES(preferred_activities),
           dietary_preferences = VALUES(dietary_preferences),
           other_preferences = VALUES(other_preferences)`,
        parameters
      );
      const [saved] = await connection.execute(
        `SELECT id, user_id, ${PREFERENCE_FIELDS.join(", ")}, created_at, updated_at
         FROM user_preferences WHERE user_id = ? LIMIT 1`,
        [req.user.id]
      );
      await connection.commit();
      const preferences = saved[0];
      return res.status(200).json({ success: true, message: "Travel preferences updated", preferences: { ...preferences, user_id: Number(preferences.user_id), preferred_activities: parseActivities(preferences.preferred_activities) } });
    } catch (error) {
      if (connection) {
        try { await connection.rollback(); } catch { /* Preserve the original database failure. */ }
      }
      logProfileFailure("Update preferences", error);
      return res.status(500).json({ success: false, message: "Unable to update preferences" });
    } finally {
      connection?.release();
    }
  };

  return { getProfile, requireOwnProfileImage, updateProfile, uploadProfileImage, getAddresses, createAddress, updateAddress, deleteAddress, getPreferences, updatePreferences };
}

const handlers = createProfileHandlers();
export const getProfile = handlers.getProfile;
export const requireOwnProfileImage = handlers.requireOwnProfileImage;
export const updateProfile = handlers.updateProfile;
export const uploadProfileImage = handlers.uploadProfileImage;
export const getAddresses = handlers.getAddresses;
export const createAddress = handlers.createAddress;
export const updateAddress = handlers.updateAddress;
export const deleteAddress = handlers.deleteAddress;
export const getPreferences = handlers.getPreferences;
export const updatePreferences = handlers.updatePreferences;
