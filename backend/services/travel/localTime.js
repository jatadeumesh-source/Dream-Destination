export function getLocalTime(timezone, now = new Date()) {
  const date = now instanceof Date ? now : new Date(now);
  const formatter = new Intl.DateTimeFormat("en-IN", { timeZone: timezone, dateStyle: "full", timeStyle: "long", hour12: false });
  return { timezone, current_time: formatter.format(date), current_time_iso: date.toISOString(), utc_offset: new Intl.DateTimeFormat("en", { timeZone: timezone, timeZoneName: "shortOffset" }).formatToParts(date).find((part) => part.type === "timeZoneName")?.value || null };
}
