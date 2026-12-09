const MAX_ORDER_AMOUNT_CENTS = 999999999999n;

export function validateCouponRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Request body must be an object" };
  const extra = Object.keys(body).find((key) => !["code", "order_amount"].includes(key));
  if (extra) return { error: `Unsupported field: ${extra}` };
  if (typeof body.code !== "string") return { error: "code is required and must be a string" };
  const code = body.code.trim().toUpperCase();
  if (!code || code.length > 50 || !/^[A-Z0-9][A-Z0-9_-]*$/.test(code)) return { error: "code must contain 1 to 50 letters, numbers, underscores, or hyphens" };
  if (!["string", "number"].includes(typeof body.order_amount) || typeof body.order_amount === "number" && !Number.isFinite(body.order_amount)) {
    return { error: "order_amount must be a positive amount" };
  }
  const amountText = String(body.order_amount);
  const match = /^(0|[1-9]\d{0,9})(?:\.(\d{1,2}))?$/.exec(amountText);
  if (!match) return { error: "order_amount must be a positive amount with up to 2 decimal places" };
  const cents = BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0"));
  if (cents < 1n || cents > MAX_ORDER_AMOUNT_CENTS) return { error: "order_amount is outside the supported range" };
  return { value: { code, orderAmountCents: cents } };
}
