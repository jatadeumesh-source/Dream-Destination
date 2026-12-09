const UINT64_MAX = 18446744073709551615n;
const MAX_PRICE = 9999999999.99;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const MAX_PAGE = 1000000;

export function parsePackageId(value) {
  if (typeof value !== "string" || !/^[1-9]\d{0,19}$/.test(value)) return null;
  try { return BigInt(value) <= UINT64_MAX ? BigInt(value).toString() : null; } catch { return null; }
}

export function validatePackageSlug(value) {
  if (typeof value !== "string") return null;
  const slug = value.trim().toLowerCase();
  return slug.length <= 200 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : null;
}

function checkKeys(query, allowed) {
  if (!query || typeof query !== "object" || Array.isArray(query)) return "Query parameters are invalid";
  const extra = Object.keys(query).find((key) => !allowed.includes(key));
  return extra ? `Unsupported query parameter: ${extra}` : null;
}

function parsePagination(query) {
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

function parsePrice(value, key) {
  if (typeof value !== "string" || !/^\d+(?:\.\d{1,2})?$/.test(value)) return { error: `${key} must be a non-negative amount with up to 2 decimal places` };
  const price = Number(value);
  if (!Number.isFinite(price) || price > MAX_PRICE) return { error: `${key} exceeds the supported price range` };
  return { value };
}

function parseDuration(value, key) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return { error: `${key} must be a positive integer` };
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || number > 10000) return { error: `${key} must be between 1 and 10000` };
  return { value: number };
}

function parseSearch(value) {
  if (typeof value !== "string") return { error: "q must be a string" };
  const search = value.trim();
  if (!search || search.length > 100) return { error: "q must contain 1 to 100 characters" };
  return { value: search };
}

function validateList(query, allowed, requireSearch = false) {
  const keyError = checkKeys(query, allowed);
  if (keyError) return { error: keyError };
  const pagination = parsePagination(query);
  if (pagination.error) return pagination;
  const value = { ...pagination.value, minPrice: null, maxPrice: null, minDays: null, maxDays: null, minNights: null, maxNights: null, destinationId: null, search: null, featured: null };
  if (requireSearch || query.q !== undefined) {
    const parsed = parseSearch(query.q);
    if (parsed.error) return parsed;
    value.search = parsed.value;
  } else if (query.search !== undefined) {
    const parsed = parseSearch(query.search);
    if (parsed.error) return parsed;
    value.search = parsed.value;
  }
  const filters = [
    ["min_price", "minPrice", parsePrice], ["max_price", "maxPrice", parsePrice],
    ["min_days", "minDays", parseDuration], ["max_days", "maxDays", parseDuration],
    ["min_nights", "minNights", parseDuration], ["max_nights", "maxNights", parseDuration],
  ];
  for (const [queryKey, valueKey, parser] of filters) {
    if (query[queryKey] === undefined) continue;
    const parsed = parser(query[queryKey], queryKey);
    if (parsed.error) return parsed;
    value[valueKey] = parsed.value;
  }
  if (value.minPrice !== null && value.maxPrice !== null && Number(value.minPrice) > Number(value.maxPrice)) return { error: "min_price cannot exceed max_price" };
  if (value.minDays !== null && value.maxDays !== null && value.minDays > value.maxDays) return { error: "min_days cannot exceed max_days" };
  if (value.minNights !== null && value.maxNights !== null && value.minNights > value.maxNights) return { error: "min_nights cannot exceed max_nights" };
  if (query.destination_id !== undefined) {
    value.destinationId = parsePackageId(query.destination_id);
    if (!value.destinationId) return { error: "destination_id must be a positive integer" };
  }
  return { value };
}

export function validatePackageListQuery(query) {
  return validateList(query, ["page", "limit", "min_price", "max_price", "min_days", "max_days", "min_nights", "max_nights", "destination_id", "search"]);
}

export function validatePackageSearchQuery(query) {
  return validateList(query, ["q", "page", "limit"], true);
}

export function validateFeaturedPackageQuery(query) {
  return validateList(query, ["page", "limit"]);
}
