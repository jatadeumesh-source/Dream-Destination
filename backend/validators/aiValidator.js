const MAX_AMOUNT_CENTS = 999999999999n;
const STYLE_OPTIONS = new Set(["Adventure", "Luxury", "Relaxation", "Budget", "Family", "Romantic"]);
const INTEREST_OPTIONS = new Set(["Adventure", "Nature", "Beaches", "History", "Culture", "Food", "Shopping", "Wildlife", "Photography", "Relaxation"]);
const TRANSPORT_OPTIONS = new Set(["Flight", "Train", "Car", "Bus"]);
const UINT64_MAX = 18446744073709551615n;

function parseAmount(value, name, { minimum = 0n } = {}) {
  if (!["string", "number"].includes(typeof value) || typeof value === "number" && !Number.isFinite(value)) return { error: `${name} must be a valid amount` };
  const match = /^(0|[1-9]\d{0,9})(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) return { error: `${name} must have at most 2 decimal places and fit the supported range` };
  const cents = BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0"));
  if (cents < minimum || cents > MAX_AMOUNT_CENTS) return { error: `${name} is outside the supported range` };
  return { cents, value: `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}` };
}

function parseDate(value, name) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return { error: `${name} must use YYYY-MM-DD format` };
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return { error: `${name} is not a valid date` };
  return { value, date };
}

function keysError(body, allowed) {
  const extra = Object.keys(body).find((key) => !allowed.includes(key));
  return extra ? `Unsupported field: ${extra}` : null;
}

export function validateTripRequest(body, now = new Date()) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Request body must be an object" };
  const unknown = keysError(body, ["destination", "startDate", "endDate", "travelers", "budget", "travelStyle", "interests", "transport"]);
  if (unknown) return { error: unknown };
  if (typeof body.destination !== "string" || body.destination.trim().length < 2 || body.destination.trim().length > 120) return { error: "destination must contain 2 to 120 characters" };
  const start = parseDate(body.startDate, "startDate");
  if (start.error) return start;
  const end = parseDate(body.endDate, "endDate");
  if (end.error) return end;
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (start.date < today) return { error: "startDate cannot be in the past" };
  if (end.date < start.date) return { error: "endDate cannot be before startDate" };
  const durationDays = Math.round((end.date - start.date) / 86400000) + 1;
  if (durationDays > 30) return { error: "Trip duration cannot exceed 30 days" };
  const travelers = typeof body.travelers === "string" && /^\d+$/.test(body.travelers) ? Number(body.travelers) : body.travelers;
  if (!Number.isSafeInteger(travelers) || travelers < 1 || travelers > 20) return { error: "travelers must be an integer from 1 to 20" };
  const budget = parseAmount(body.budget, "budget", { minimum: 100000n });
  if (budget.error) return budget;
  if (typeof body.travelStyle !== "string" || !STYLE_OPTIONS.has(body.travelStyle)) return { error: "travelStyle is not supported" };
  if (!Array.isArray(body.interests) || body.interests.length > INTEREST_OPTIONS.size || body.interests.some((item) => typeof item !== "string" || !INTEREST_OPTIONS.has(item)) || new Set(body.interests).size !== body.interests.length) return { error: "interests must be a unique array of supported travel interests" };
  if (typeof body.transport !== "string" || !TRANSPORT_OPTIONS.has(body.transport)) return { error: "transport is not supported" };
  return { value: {
    destination: body.destination.trim(), startDate: start.value, endDate: end.value,
    travelers, budget: budget.value, travelStyle: body.travelStyle,
    interests: [...body.interests], transport: body.transport,
  } };
}

export function parseAiResourceId(value) {
  if (typeof value !== "string" || !/^[1-9]\d{0,19}$/.test(value)) return null;
  try { return BigInt(value) <= UINT64_MAX ? BigInt(value).toString() : null; } catch { return null; }
}

export function validateAssistantRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Request body must be an object" };
  const unknown = keysError(body, ["message", "conversation_id"]);
  if (unknown) return { error: unknown };
  if (typeof body.message !== "string" || !body.message.trim() || body.message.trim().length > 2000) return { error: "message must contain 1 to 2000 characters" };
  let conversationId = null;
  if (body.conversation_id !== undefined && body.conversation_id !== null) {
    conversationId = parseAiResourceId(String(body.conversation_id));
    if (!conversationId) return { error: "conversation_id must be a positive integer" };
  }
  return { value: { message: body.message.trim(), conversationId } };
}

function parseTime(value) {
  if (typeof value !== "string") return null;
  const time = value.trim();
  if (/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)) return time.slice(0, 5);
  const match = /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/i.exec(time);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}

export function validateGeneratedItinerary(output, trip) {
  if (!output || typeof output !== "object" || Array.isArray(output) || !Array.isArray(output.days)) return { error: "AI output did not contain a valid itinerary" };
  const tripDays = Math.round((new Date(`${trip.endDate}T00:00:00.000Z`) - new Date(`${trip.startDate}T00:00:00.000Z`)) / 86400000) + 1;
  if (output.days.length !== tripDays || output.days.length < 1 || output.days.length > 30) return { error: "AI output has an invalid number of itinerary days" };
  const days = [];
  for (let index = 0; index < output.days.length; index += 1) {
    const sourceDay = output.days[index];
    if (!sourceDay || typeof sourceDay !== "object" || Array.isArray(sourceDay) || typeof sourceDay.title !== "string" || !sourceDay.title.trim() || sourceDay.title.length > 180 || !Array.isArray(sourceDay.activities) || sourceDay.activities.length < 1 || sourceDay.activities.length > 12) return { error: `AI output day ${index + 1} is invalid` };
    const activities = [];
    for (const activity of sourceDay.activities) {
      if (!activity || typeof activity !== "object" || Array.isArray(activity)) return { error: `AI output day ${index + 1} has an invalid activity` };
      for (const [key, max] of [["title", 180], ["location", 180], ["type", 60], ["duration", 60]]) {
        if (typeof activity[key] !== "string" || !activity[key].trim() || activity[key].length > max) return { error: `AI output activity ${key} is invalid` };
      }
      const time = parseTime(activity.time);
      if (!time) return { error: "AI output activity time is invalid" };
      const parsedActivityCost = activity.estimatedCost === undefined ? { value: "0.00" } : parseAmount(activity.estimatedCost, "estimatedCost");
      if (parsedActivityCost.error) return { error: "AI output activity cost is invalid" };
      activities.push({
        time: activity.time.trim(), title: activity.title.trim(), location: activity.location.trim(),
        type: activity.type.trim(), duration: activity.duration.trim(),
        ...(typeof activity.description === "string" ? { description: activity.description.slice(0, 1000) } : {}),
        estimatedCost: parsedActivityCost.value,
      });
    }
    const dayDate = new Date(`${trip.startDate}T00:00:00.000Z`);
    dayDate.setUTCDate(dayDate.getUTCDate() + index);
    days.push({ id: index + 1, date: dayDate.toISOString().slice(0, 10), title: sourceDay.title.trim(), ...(typeof sourceDay.description === "string" ? { description: sourceDay.description.slice(0, 1000) } : {}), activities });
  }
  let estimatedCost = null;
  if (output.estimatedCost !== undefined && output.estimatedCost !== null) {
    const parsed = parseAmount(output.estimatedCost, "estimatedCost");
    if (parsed.error) return { error: "AI output estimated cost is invalid" };
    const tripBudget = parseAmount(trip.budget, "budget");
    if (tripBudget.error || parsed.cents > tripBudget.cents) return { error: "AI output estimated cost exceeds the trip budget" };
    estimatedCost = parsed.value;
  }
  return { value: { days, estimatedCost } };
}

export function validateItineraryRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Request body must be an object" };
  const unknown = keysError(body, ["trip", "days", "totalEstimatedCost"]);
  if (unknown) return { error: unknown };
  const trip = validateTripRequest(body.trip);
  if (trip.error) return { error: `trip: ${trip.error}` };
  const plan = validateGeneratedItinerary({ days: body.days, estimatedCost: body.totalEstimatedCost }, trip.value);
  if (plan.error) return plan;
  return { value: { trip: trip.value, days: plan.value.days, totalEstimatedCost: plan.value.estimatedCost } };
}
