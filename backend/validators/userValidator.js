const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;
const PHONE_CHARACTERS = /^\+?[0-9().\s-]+$/;
const POSTAL_CHARACTERS = /^[A-Za-z0-9][A-Za-z0-9 -]{0,14}$/;

function cleanText(value, maxLength, { required = false, nullable = false } = {}) {
  if (value === null && nullable) return { value: null };
  if (typeof value !== "string") return { error: "must be a string" };
  const text = value.trim();
  if ((!text && required) || text.length > maxLength || CONTROL_CHARACTERS.test(text)) {
    return { error: required && !text ? "is required" : `must be at most ${maxLength} characters and contain no control characters` };
  }
  return { value: text || (nullable ? null : "") };
}

function onlyAllowedKeys(body, allowed) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Request body must be a JSON object";
  const unknown = Object.keys(body).filter((key) => !allowed.includes(key));
  return unknown.length ? `Unsupported field: ${unknown[0]}` : null;
}

export function parseResourceId(value) {
  if (typeof value !== "string" || !/^\d{1,19}$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function validateProfileUpdate(body) {
  const error = onlyAllowedKeys(body, ["full_name", "phone"]);
  if (error) return { error };
  const result = {};
  if (Object.hasOwn(body, "full_name")) {
    const name = cleanText(body.full_name, 120, { required: true });
    if (name.error) return { error: `full_name ${name.error}` };
    result.full_name = name.value;
  }
  if (Object.hasOwn(body, "phone")) {
    if (body.phone === null || body.phone === "") {
      result.phone = null;
    } else {
      if (typeof body.phone !== "string") return { error: "phone must be a string or null" };
      const original = body.phone.trim();
      if (original.length > 20 || !PHONE_CHARACTERS.test(original)) return { error: "phone must contain 7 to 15 digits and use only standard phone punctuation" };
      const normalized = original.replace(/[().\s-]/g, "");
      const digits = normalized.replace(/^\+/, "");
      if (!/^\d{7,15}$/.test(digits)) return { error: "phone must contain 7 to 15 digits" };
      result.phone = normalized;
    }
  }
  if (!Object.keys(result).length) return { error: "Provide full_name and/or phone" };
  return { value: result };
}

function validateDefaultFlag(value) {
  if (value === true || value === 1 || value === "1") return { value: 1 };
  if (value === false || value === 0 || value === "0") return { value: 0 };
  return { error: "is_default must be a boolean" };
}

export function validateAddress(body, { partial = false } = {}) {
  const allowed = ["address_line", "city", "state", "postal_code", "country", "is_default"];
  const error = onlyAllowedKeys(body, allowed);
  if (error) return { error };
  if (!Object.keys(body).length) return { error: "Provide at least one address field" };
  const result = {};
  for (const [key, max] of [["address_line", 255], ["city", 100], ["state", 100], ["country", 100]]) {
    if (!Object.hasOwn(body, key)) continue;
    const required = key === "address_line" && !partial;
    if ((key !== "address_line") && body[key] === null) { result[key] = null; continue; }
    const item = cleanText(body[key], max, { required, nullable: key !== "address_line" });
    if (item.error) return { error: `${key} ${item.error}` };
    result[key] = item.value;
  }
  if (!partial && !Object.hasOwn(result, "address_line")) return { error: "address_line is required" };
  if (Object.hasOwn(body, "postal_code")) {
    if (body.postal_code === null || body.postal_code === "") result.postal_code = null;
    else if (typeof body.postal_code !== "string" || body.postal_code.trim().length > 15 || !POSTAL_CHARACTERS.test(body.postal_code.trim())) return { error: "postal_code must be at most 15 letters, digits, spaces or hyphens" };
    else result.postal_code = body.postal_code.trim();
  }
  if (Object.hasOwn(body, "is_default")) {
    const flag = validateDefaultFlag(body.is_default);
    if (flag.error) return { error: flag.error };
    result.is_default = flag.value;
  }
  if (!partial && !Object.hasOwn(result, "country")) result.country = "India";
  return { value: result };
}

const PREFERENCE_LENGTHS = {
  preferred_travel_type: 100,
  preferred_budget: 100,
  preferred_destination: 180,
  dietary_preferences: 150,
  other_preferences: 2000,
};

export function validatePreferences(body) {
  const allowed = [...Object.keys(PREFERENCE_LENGTHS), "preferred_activities"];
  const error = onlyAllowedKeys(body, allowed);
  if (error) return { error };
  if (!Object.keys(body).length) return { error: "Provide at least one preference" };
  const result = {};
  for (const [key, max] of Object.entries(PREFERENCE_LENGTHS)) {
    if (!Object.hasOwn(body, key)) continue;
    const item = cleanText(body[key], max, { nullable: true });
    if (item.error) return { error: `${key} ${item.error}` };
    result[key] = item.value;
  }
  if (Object.hasOwn(body, "preferred_activities")) {
    const activities = body.preferred_activities;
    if (activities === null) result.preferred_activities = null;
    else if (!Array.isArray(activities) || activities.length > 30 || activities.some((item) => typeof item !== "string" || !item.trim() || item.trim().length > 80 || CONTROL_CHARACTERS.test(item))) {
      return { error: "preferred_activities must be an array of up to 30 non-empty strings, each at most 80 characters" };
    } else result.preferred_activities = activities.map((item) => item.trim());
  }
  return { value: result };
}
