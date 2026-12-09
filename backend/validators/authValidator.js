const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(value) {
  const email = normalizeEmail(value);
  return email.length <= 150 && EMAIL_PATTERN.test(email);
}

export function validatePassword(value) {
  if (typeof value !== "string") return "Password is required";
  if (value.length < 8) return "Password must contain at least 8 characters";
  if (Buffer.byteLength(value, "utf8") > 72) return "Password must not exceed 72 UTF-8 bytes";
  return null;
}

export function getTrimmedString(value, maxLength) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length <= maxLength ? trimmed : "";
}
