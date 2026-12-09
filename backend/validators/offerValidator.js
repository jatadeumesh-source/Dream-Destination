const UINT64_MAX = 18446744073709551615n;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const MAX_PAGE = 1000000;

export function parseOfferId(value) {
  if (typeof value !== "string" || !/^[1-9]\d{0,19}$/.test(value)) return null;
  try { return BigInt(value) <= UINT64_MAX ? BigInt(value).toString() : null; } catch { return null; }
}

function validateKeys(query, allowed) {
  if (!query || typeof query !== "object" || Array.isArray(query)) return "Query parameters are invalid";
  const extra = Object.keys(query).find((key) => !allowed.includes(key));
  return extra ? `Unsupported query parameter: ${extra}` : null;
}

function parsePageLimit(query) {
  const pageText = query.page === undefined ? String(DEFAULT_PAGE) : query.page;
  const limitText = query.limit === undefined ? String(DEFAULT_LIMIT) : query.limit;
  if (typeof pageText !== "string" || !/^\d+$/.test(pageText)) return { error: "page must be a positive integer" };
  if (typeof limitText !== "string" || !/^\d+$/.test(limitText)) return { error: "limit must be a positive integer" };
  const page = Number(pageText);
  const limit = Number(limitText);
  if (!Number.isSafeInteger(page) || page < 1 || page > MAX_PAGE) return { error: `page must be between 1 and ${MAX_PAGE}` };
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) return { error: `limit must be between 1 and ${MAX_LIMIT}` };
  return { value: { page, limit, offset: (page - 1) * limit } };
}

export function validateOfferListQuery(query) {
  const error = validateKeys(query, ["page", "limit"]);
  if (error) return { error };
  return parsePageLimit(query);
}

export function validateOfferSearchQuery(query) {
  const error = validateKeys(query, ["q", "page", "limit"]);
  if (error) return { error };
  if (typeof query.q !== "string") return { error: "q is required and must be a string" };
  const q = query.q.trim();
  if (!q || q.length > 100) return { error: "q must contain 1 to 100 characters" };
  const pagination = parsePageLimit(query);
  if (pagination.error) return pagination;
  return { value: { ...pagination.value, q } };
}
