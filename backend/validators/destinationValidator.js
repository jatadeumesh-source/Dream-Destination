const MYSQL_BIGINT_UNSIGNED_MAX = 18446744073709551615n;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const MAX_PAGE = 1_000_000;

export function parseDestinationId(value) {
  let text;
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value <= 0) return null;
    text = String(value);
  } else if (typeof value === "string") {
    text = value;
  } else {
    return null;
  }
  if (!/^[1-9]\d{0,19}$/.test(text)) return null;
  try {
    return BigInt(text) <= MYSQL_BIGINT_UNSIGNED_MAX ? BigInt(text).toString() : null;
  } catch {
    return null;
  }
}

export function validateDestinationSlug(value) {
  if (typeof value !== "string") return null;
  const slug = value.trim().toLowerCase();
  if (slug.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return slug;
}

function validateQueryObject(query, allowedKeys) {
  if (!query || typeof query !== "object" || Array.isArray(query)) return "Query parameters are invalid";
  const unsupported = Object.keys(query).find((key) => !allowedKeys.includes(key));
  return unsupported ? `Unsupported query parameter: ${unsupported}` : null;
}

function parsePageLimit(query) {
  const pageValue = query.page === undefined ? String(DEFAULT_PAGE) : query.page;
  const limitValue = query.limit === undefined ? String(DEFAULT_LIMIT) : query.limit;
  if (typeof pageValue !== "string" || !/^\d+$/.test(pageValue)) return { error: "page must be a positive integer" };
  if (typeof limitValue !== "string" || !/^\d+$/.test(limitValue)) return { error: "limit must be a positive integer" };
  const page = Number(pageValue);
  const limit = Number(limitValue);
  if (!Number.isSafeInteger(page) || page < 1 || page > MAX_PAGE) return { error: `page must be between 1 and ${MAX_PAGE}` };
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) return { error: `limit must be between 1 and ${MAX_LIMIT}` };
  return { value: { page, limit, offset: (page - 1) * limit } };
}

function parseSearch(value) {
  if (typeof value !== "string") return { error: "Search query must be a string" };
  const search = value.trim();
  if (!search || search.length > 100) return { error: "Search query must contain 1 to 100 characters" };
  return { value: search };
}

export function validateDestinationListQuery(query) {
  const error = validateQueryObject(query, ["page", "limit", "search", "state_id", "featured"]);
  if (error) return { error };
  const pagination = parsePageLimit(query);
  if (pagination.error) return pagination;
  const value = { ...pagination.value, search: null, stateId: null, featured: null };

  if (query.search !== undefined) {
    const search = parseSearch(query.search);
    if (search.error) return search;
    value.search = search.value;
  }
  if (query.state_id !== undefined) {
    const stateId = parseDestinationId(query.state_id);
    if (!stateId) return { error: "state_id must be a positive integer" };
    value.stateId = stateId;
  }
  if (query.featured !== undefined) {
    if (["1", "true"].includes(query.featured)) value.featured = 1;
    else if (["0", "false"].includes(query.featured)) value.featured = 0;
    else return { error: "featured must be true, false, 1, or 0" };
  }
  return { value };
}

export function validateDestinationSearchQuery(query) {
  const error = validateQueryObject(query, ["q", "page", "limit"]);
  if (error) return { error };
  const search = parseSearch(query.q);
  if (search.error) return search;
  const pagination = parsePageLimit(query);
  if (pagination.error) return pagination;
  return { value: { ...pagination.value, search: search.value } };
}

export function validateFeaturedQuery(query) {
  const error = validateQueryObject(query, ["page", "limit"]);
  if (error) return { error };
  return parsePageLimit(query);
}
