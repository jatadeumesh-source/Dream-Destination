const cache = new Map();
const TTL = 12 * 60 * 60 * 1000;

export function createCurrencyService({ fetchImpl = globalThis.fetch, env = process.env, now = Date.now } = {}) {
  const base = () => (env.FRANKFURTER_BASE_URL || "https://api.frankfurter.dev/v2").replace(/\/$/, "");
  return {
    async currencies() {
      const key = "currencies";
      const found = cache.get(key);
      if (found && found.expires > now()) return found.value;
      const response = await fetchImpl(`${base()}/currencies`, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } });
      if (!response.ok) throw new Error("CURRENCY_PROVIDER_ERROR");
      const data = await response.json();
      if (!data || typeof data !== "object") throw new Error("CURRENCY_PROVIDER_INVALID_RESPONSE");
      const value = Array.isArray(data)
        ? data.map((item) => ({ code: item.iso_code || item.code, name: item.name, symbol: item.symbol || null }))
        : Object.entries(data).map(([code, item]) => ({ code, name: item.name, symbol: item.symbol || null }));
      if (!value.length || value.some((item) => typeof item.code !== "string" || typeof item.name !== "string")) throw new Error("CURRENCY_PROVIDER_INVALID_RESPONSE");
      cache.set(key, { value, expires: now() + TTL });
      return value;
    },
    async convert({ amount, from, to }) {
      const key = `rate:${from}:${to}`;
      let rate = cache.get(key);
      if (!rate || rate.expires <= now()) {
        const response = await fetchImpl(`${base()}/rate/${encodeURIComponent(from.toLowerCase())}/${encodeURIComponent(to.toLowerCase())}`, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } });
        if (response.status === 404 || response.status === 422 || response.status === 400) return { invalidCurrency: true };
        if (!response.ok) throw new Error("CURRENCY_PROVIDER_ERROR");
        const data = await response.json();
        if (!Number.isFinite(data.rate) || typeof data.date !== "string") throw new Error("CURRENCY_PROVIDER_INVALID_RESPONSE");
        rate = { value: { rate: data.rate, date: data.date }, expires: now() + TTL };
        cache.set(key, rate);
      }
      return { amount, from, to, rate: rate.value.rate, converted_amount: Number((amount * rate.value.rate).toFixed(2)), rate_date: rate.value.date };
    },
  };
}

export default createCurrencyService();
