const MAX_ID = 18446744073709551615n;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const parseId = (value) => {
  const text = String(value ?? "");
  if (!/^[1-9]\d{0,19}$/.test(text)) return null;
  try { return BigInt(text) <= MAX_ID ? text : null; } catch { return null; }
};
const dateIsReal = (value) => {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

export function validateBookingCreate(body, today = new Date().toISOString().slice(0, 10)) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Request body must be an object" };
  const allowed = ["package_id", "travel_date", "return_date", "adults", "children", "travellers", "coupon_code"];
  if (Object.keys(body).some((key) => !allowed.includes(key))) return { error: "Request contains unsupported fields" };
  const packageId = parseId(body.package_id);
  if (!packageId) return { error: "package_id must be a positive integer" };
  if (!dateIsReal(body.travel_date) || body.travel_date < today) return { error: "travel_date must be a valid date today or later" };
  if (body.return_date != null && (!dateIsReal(body.return_date) || body.return_date <= body.travel_date)) return { error: "return_date must be after travel_date" };
  const adults = body.adults;
  const children = body.children ?? 0;
  if (!Number.isInteger(adults) || adults < 1 || adults > 20 || !Number.isInteger(children) || children < 0 || children > 20 || adults + children > 20) return { error: "Traveller counts are invalid" };
  if (!Array.isArray(body.travellers) || body.travellers.length !== adults + children) return { error: "travellers must contain one record per traveller" };
  const travellers = [];
  for (let i = 0; i < body.travellers.length; i += 1) {
    const t = body.travellers[i];
    if (!t || typeof t !== "object" || Array.isArray(t) || Object.keys(t).some((k) => !["full_name", "firstName", "lastName", "age", "gender", "traveller_type"].includes(k))) return { error: `travellers[${i}] is invalid` };
    const fullName = typeof t.full_name === "string" ? t.full_name.trim() : [t.firstName, t.lastName].filter((x) => typeof x === "string").join(" ").trim();
    if (fullName.length < 2 || fullName.length > 150 || /[<>\u0000-\u001f]/.test(fullName)) return { error: `travellers[${i}] must have a valid name` };
    if (t.age != null && (!Number.isInteger(t.age) || t.age < 0 || t.age > 120)) return { error: `travellers[${i}].age must be between 0 and 120` };
    if (t.gender != null && (typeof t.gender !== "string" || t.gender.trim().length > 30)) return { error: `travellers[${i}].gender is invalid` };
    const inferred = i < adults ? "adult" : "child";
    const type = t.traveller_type ?? inferred;
    if (!(["adult", "child"].includes(type)) || type !== inferred) return { error: `travellers[${i}].traveller_type does not match traveller counts` };
    travellers.push({ full_name: fullName, age: t.age ?? null, gender: t.gender?.trim() || null, traveller_type: type });
  }
  let couponCode = null;
  if (body.coupon_code != null) {
    if (typeof body.coupon_code !== "string" || !/^[A-Za-z0-9_-]{2,50}$/.test(body.coupon_code.trim())) return { error: "coupon_code is invalid" };
    couponCode = body.coupon_code.trim().toUpperCase();
  }
  return { value: { packageId, travelDate: body.travel_date, returnDate: body.return_date ?? null, adults, children, travellerCount: adults + children, travellers, couponCode } };
}

export function validateBookingId(value) { return parseId(value); }
export function validateTravellerUpdate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 1 || !Array.isArray(body.travellers)) return { error: "Provide only a travellers array" };
  const travellers = body.travellers;
  if (!travellers.length || travellers.length > 20) return { error: "travellers must contain 1 to 20 records" };
  const normalized = [];
  for (let i = 0; i < travellers.length; i += 1) {
    const t = travellers[i];
    if (!t || typeof t !== "object" || Array.isArray(t) || Object.keys(t).some((key) => !["full_name", "firstName", "lastName", "traveller_type", "age", "gender"].includes(key))) return { error: `travellers[${i}] contains unsupported fields` };
    const fullName = typeof t?.full_name === "string" ? t.full_name.trim() : [t?.firstName, t?.lastName].filter((x) => typeof x === "string").join(" ").trim();
    const type = t?.traveller_type;
    if (!fullName || fullName.length > 150 || !["adult", "child"].includes(type) || (t.age != null && (!Number.isInteger(t.age) || t.age < 0 || t.age > 120))) return { error: `travellers[${i}] is invalid` };
    normalized.push({ full_name: fullName, traveller_type: type, age: t.age ?? null, gender: typeof t.gender === "string" ? t.gender.trim().slice(0, 30) : null });
  }
  return { value: normalized };
}
export function validateCancellationBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((k) => k !== "reason")) return { error: "Only reason is supported" };
  if (body.reason != null && (typeof body.reason !== "string" || body.reason.trim().length > 2000)) return { error: "reason must be at most 2000 characters" };
  return { value: { reason: body.reason?.trim() || null } };
}
export function validateCancellationDecision(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 1 || !["approved", "rejected"].includes(body.status)) return { error: "status must be approved or rejected" };
  return { value: { status: body.status } };
}
