export function toCents(value) {
  if (value === null || value === undefined) return null;
  const text = String(value);
  const match = /^(0|[1-9]\d*)(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) throw new TypeError("Invalid monetary value");
  const whole = BigInt(match[1]);
  const fraction = BigInt((match[2] || "").padEnd(2, "0"));
  return whole * 100n + fraction;
}

export function fromCents(cents) {
  const safeCents = cents < 0n ? 0n : cents;
  return `${safeCents / 100n}.${String(safeCents % 100n).padStart(2, "0")}`;
}

export function calculateDiscountCents(amountCents, discountType, discountValue, maximumDiscount = null) {
  const valueCents = toCents(discountValue);
  if (amountCents === null || valueCents === null) return null;
  let discount;
  if (discountType === "percentage") discount = (amountCents * valueCents + 5000n) / 10000n;
  else if (discountType === "fixed") discount = valueCents;
  else throw new TypeError("Unsupported discount type");
  if (maximumDiscount !== null && maximumDiscount !== undefined) {
    const capCents = toCents(maximumDiscount);
    if (capCents !== null && discount > capCents) discount = capCents;
  }
  if (discount > amountCents) discount = amountCents;
  return discount < 0n ? 0n : discount;
}
