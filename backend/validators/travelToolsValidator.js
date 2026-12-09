const supportedModes = new Set(["car", "bike", "walking"]);
const currencies = /^[A-Z]{3}$/;

export function validateDestinationId(value) {
  if (typeof value !== "string" || !/^[1-9]\d{0,19}$/.test(value)) return null;
  try { return BigInt(value) <= 18446744073709551615n ? value : null; } catch { return null; }
}

export function validateWeatherQuery(query) {
  if (!query || Object.keys(query).some((key) => key !== "destination_id")) return { error: "Only destination_id is supported" };
  const id = validateDestinationId(query.destination_id);
  return id ? { value: { destinationId: id } } : { error: "destination_id must be a positive integer" };
}

export function validateCurrencyListQuery(query) {
  return query && Object.keys(query).length === 0 ? { value: {} } : { error: "Currency list does not accept query parameters" };
}

export function validateCurrencyConversionQuery(query) {
  if (!query || Object.keys(query).some((key) => !["amount", "from", "to"].includes(key))) return { error: "Only amount, from, and to are supported" };
  const amount = typeof query.amount === "string" && query.amount.length <= 15 ? Number(query.amount) : NaN;
  const from = typeof query.from === "string" ? query.from.toUpperCase() : "";
  const to = typeof query.to === "string" ? query.to.toUpperCase() : "";
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000) return { error: "amount must be greater than 0 and at most 1000000000" };
  if (!currencies.test(from) || !currencies.test(to)) return { error: "from and to must be three-letter currency codes" };
  return { value: { amount, from, to } };
}

export function validateTimezoneQuery(query) {
  if (!query || Object.keys(query).some((key) => key !== "timezone")) return { error: "Only timezone is supported" };
  if (typeof query.timezone !== "string" || query.timezone.length > 100 || !/^[A-Za-z0-9_+.-]+(?:\/[A-Za-z0-9_+.-]+)*$/.test(query.timezone) || query.timezone.includes("..")) return { error: "timezone must be a valid IANA timezone ID" };
  try {
    new Intl.DateTimeFormat("en", { timeZone: query.timezone }).format(new Date());
    return { value: { timezone: query.timezone } };
  } catch { return { error: "timezone must be a valid IANA timezone ID" }; }
}

function coordinate(value, label, min, max) {
  if (!(typeof value === "number" || (typeof value === "string" && value.trim() !== ""))) return { error: `${label} must be a valid coordinate` };
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return { error: `${label} must be between ${min} and ${max}` };
  return { value: parsed };
}

export function validateDistanceBody(body) {
  const allowed = ["origin_lat", "origin_lng", "destination_lat", "destination_lng"];
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 4 || Object.keys(body).some((key) => !allowed.includes(key))) return { error: "Provide origin_lat, origin_lng, destination_lat, and destination_lng" };
  const bounds = { origin_lat: [-90, 90], destination_lat: [-90, 90], origin_lng: [-180, 180], destination_lng: [-180, 180] };
  const value = {};
  for (const key of allowed) {
    const result = coordinate(body[key], key, ...bounds[key]);
    if (result.error) return result;
    value[key] = result.value;
  }
  return { value };
}

export function validateRouteBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !["start", "destination", "mode"].includes(key)) || Object.keys(body).length !== 3) return { error: "Provide start, destination, and mode" };
  if (typeof body.start !== "string" || typeof body.destination !== "string" || body.start.trim().length < 2 || body.destination.trim().length < 2 || body.start.length > 200 || body.destination.length > 200) return { error: "start and destination must contain 2 to 200 characters" };
  if (body.start.trim().toLowerCase() === body.destination.trim().toLowerCase()) return { error: "start and destination must be different" };
  if (typeof body.mode !== "string" || !supportedModes.has(body.mode)) return { error: "mode must be car, bike, or walking" };
  return { value: { start: body.start.trim(), destination: body.destination.trim(), mode: body.mode } };
}
