const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 10;

export function validateGlobalSearchQuery(query) {
  if (!query || typeof query !== "object" || Array.isArray(query)) return { error: "Query parameters are invalid" };
  const extra = Object.keys(query).find((key) => !["q", "limit"].includes(key));
  if (extra) return { error: `Unsupported query parameter: ${extra}` };
  if (typeof query.q !== "string") return { error: "q is required and must be a string" };
  const q = query.q.trim();
  if (!q || q.length > 100) return { error: "q must contain 1 to 100 characters" };
  const limitText = query.limit === undefined ? String(DEFAULT_LIMIT) : query.limit;
  if (typeof limitText !== "string" || !/^\d+$/.test(limitText)) return { error: "limit must be a positive integer" };
  const limit = Number(limitText);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) return { error: `limit must be between 1 and ${MAX_LIMIT}` };
  return { value: { q, limit } };
}
