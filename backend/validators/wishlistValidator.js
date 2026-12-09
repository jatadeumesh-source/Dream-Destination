const MYSQL_BIGINT_UNSIGNED_MAX = 18446744073709551615n;

export function parseWishlistId(value) {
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
    const parsed = BigInt(text);
    return parsed <= MYSQL_BIGINT_UNSIGNED_MAX ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function validateWishlistItem(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const allowed = ["destination_id", "package_id"];
  const unsupported = Object.keys(body).find((key) => !allowed.includes(key));
  if (unsupported) return { error: `Unsupported field: ${unsupported}` };

  const hasDestination = Object.hasOwn(body, "destination_id");
  const hasPackage = Object.hasOwn(body, "package_id");
  if (hasDestination === hasPackage) {
    return { error: "Provide exactly one of destination_id or package_id" };
  }

  const itemType = hasDestination ? "destination" : "package";
  const itemId = parseWishlistId(body[hasDestination ? "destination_id" : "package_id"]);
  if (!itemId) return { error: `${itemType}_id must be a positive integer` };
  return { value: { itemType, itemId } };
}

export function validateWishlistCheck(query) {
  if (!query || typeof query !== "object" || Array.isArray(query)) {
    return { error: "Provide exactly one item id" };
  }

  const keys = Object.keys(query);
  if (keys.length !== 1 || !["destination_id", "package_id"].includes(keys[0])) {
    return { error: "Provide exactly one query parameter: destination_id or package_id" };
  }

  const key = keys[0];
  const itemId = parseWishlistId(query[key]);
  if (!itemId) return { error: `${key} must be a positive integer` };
  return { value: { itemType: key === "destination_id" ? "destination" : "package", itemId } };
}
