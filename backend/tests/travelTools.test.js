import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { createServer } from "node:http";
import { createTravelToolsController } from "../controllers/travelToolsController.js";
import { createWeatherService } from "../services/weatherService.js";
import { createCurrencyService } from "../services/currencyService.js";
import { createRouteService } from "../services/routeService.js";
import { calculateHaversineDistance } from "../services/travel/distanceCalculator.js";
import { validateCurrencyConversionQuery, validateDestinationId, validateDistanceBody, validateRouteBody, validateTimezoneQuery, validateWeatherQuery } from "../validators/travelToolsValidator.js";
import { travelRouteLimiter } from "../middleware/rateLimitMiddleware.js";

function responseHarness() {
  return { code: 200, body: null, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test("destination and currency validators reject invalid IDs, amounts and codes", () => {
  assert.equal(validateDestinationId("1"), "1");
  assert.equal(validateDestinationId("0"), null);
  assert.equal(validateWeatherQuery({ destination_id: "x" }).error !== undefined, true);
  assert.equal(validateCurrencyConversionQuery({ amount: "100", from: "INR", to: "USD" }).value.amount, 100);
  assert.ok(validateCurrencyConversionQuery({ amount: "-1", from: "INR", to: "USD" }).error);
  assert.ok(validateCurrencyConversionQuery({ amount: "10", from: "INR!", to: "USD" }).error);
});

test("weather returns 404 for missing and 422 for coordinate-less active destinations", async () => {
  const service = createWeatherService({ database: { execute: async (_sql, [id]) => id === "9" ? [[{ id, name: "Null Island", latitude: null, longitude: null }]] : [[]] }, fetchImpl: async () => { throw Error("must not call provider"); } });
  const controller = createTravelToolsController({ weather: service });
  let res = responseHarness();
  await controller.weather({ query: { destination_id: "8" } }, res);
  assert.equal(res.code, 404);
  res = responseHarness();
  await controller.weather({ query: { destination_id: "9" } }, res);
  assert.equal(res.code, 422);
});

test("weather provider maps current fields and a five-day forecast", async () => {
  const data = { current: { temperature_2m: 28, relative_humidity_2m: 70, apparent_temperature: 30, weather_code: 1, wind_speed_10m: 8, visibility: 10000 }, current_units: { temperature_2m: "°C", wind_speed_10m: "km/h" }, daily: { time: ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05"], weather_code: [1, 2, 3, 61, 0], temperature_2m_max: [30, 29, 27, 25, 31], temperature_2m_min: [20, 19, 18, 17, 21] } };
  const service = createWeatherService({ database: { execute: async () => [[{ id: "21", name: "Test Bay", latitude: 1, longitude: 2 }]] }, env: { OPEN_METEO_BASE_URL: "https://weather.example/v1" }, fetchImpl: async (url) => { assert.match(String(url), /forecast/); return { ok: true, json: async () => data }; } });
  const result = await service.getForDestination("21");
  assert.equal(result.temperature, 28);
  assert.equal(result.forecast.length, 5);
});

test("weather provider errors are sanitized by the controller", async () => {
  const controller = createTravelToolsController({ weather: { getForDestination: async () => { throw Error("private provider detail"); } } });
  const res = responseHarness();
  await controller.weather({ query: { destination_id: "1" } }, res);
  assert.equal(res.code, 502);
  assert.doesNotMatch(JSON.stringify(res.body), /private provider detail/);
});

test("currency conversion reports provider rate, date and rounded result", async () => {
  const service = createCurrencyService({ env: { FRANKFURTER_BASE_URL: "https://fx.example/v2" }, now: () => 1_800_000_000_000, fetchImpl: async (url) => String(url).includes("/currencies") ? { ok: true, json: async () => ({ INR: { name: "Indian Rupee" } }) } : { ok: true, json: async () => ({ rate: 0.012, date: "2026-01-01" }) } });
  const result = await service.convert({ amount: 1000, from: "INR", to: "USD" });
  assert.equal(result.converted_amount, 12);
  assert.equal(result.rate_date, "2026-01-01");
  assert.equal((await service.currencies())[0].code, "INR");
});

test("timezone validation accepts IANA IDs and rejects invalid values", () => {
  assert.equal(validateTimezoneQuery({ timezone: "Asia/Kolkata" }).value.timezone, "Asia/Kolkata");
  assert.ok(validateTimezoneQuery({ timezone: "Mars/Olympus" }).error);
  assert.ok(validateTimezoneQuery({ timezone: "../../etc/passwd" }).error);
});

test("distance validator and Haversine calculator return a bounded approximate distance", () => {
  const parsed = validateDistanceBody({ origin_lat: 19.076, origin_lng: 72.8777, destination_lat: 18.5204, destination_lng: 73.8567 });
  assert.equal(parsed.error, undefined);
  assert.ok(Math.abs(calculateHaversineDistance(parsed.value) - 120.9) < 2);
  assert.ok(validateDistanceBody({ origin_lat: 200, origin_lng: 0, destination_lat: 1, destination_lng: 1 }).error);
});

test("route mode and locations are validated; missing credentials return 503", async () => {
  assert.ok(validateRouteBody({ start: "Mumbai", destination: "Pune", mode: "car" }).value);
  assert.ok(validateRouteBody({ start: "Mumbai", destination: "Pune", mode: "bus" }).error);
  const controller = createTravelToolsController({ route: createRouteService({ env: {}, fetchImpl: async () => { throw Error("must not call"); } }) });
  const res = responseHarness();
  await controller.route({ body: { start: "Mumbai", destination: "Pune", mode: "car" } }, res);
  assert.equal(res.code, 503);
});

test("route success, provider errors and timeout are handled", async () => {
  const success = createRouteService({ env: { GOOGLE_MAPS_API_KEY: "test-key" }, fetchImpl: async (_url, options) => { assert.equal(options.method, "POST"); return { ok: true, json: async () => ({ routes: [{ distanceMeters: 150000, duration: "7200s", description: "Test route", polyline: { encodedPolyline: "abc" } }] }) }; } });
  const result = await success.calculate({ start: "A City", destination: "B City", mode: "car" });
  assert.equal(result.distance_km, 150);
  const providerError = createTravelToolsController({ route: { calculate: async () => { throw Error("ROUTE_PROVIDER_ERROR"); } } });
  let res = responseHarness();
  await providerError.route({ body: { start: "A City", destination: "B City", mode: "walking" } }, res);
  assert.equal(res.code, 502);
  const timeout = createTravelToolsController({ route: { calculate: async () => { const error = Error("timeout"); error.name = "TimeoutError"; throw error; } } });
  res = responseHarness();
  await timeout.route({ body: { start: "A City", destination: "B City", mode: "walking" } }, res);
  assert.equal(res.code, 504);
});

test("travel route limiter returns 429 after its configured IP limit", async (t) => {
  const app = express();
  app.get("/limited", travelRouteLimiter, (_req, res) => res.json({ success: true }));
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const address = server.address();
  let finalStatus;
  for (let i = 0; i < 11; i += 1) finalStatus = (await fetch(`http://127.0.0.1:${address.port}/limited`)).status;
  assert.equal(finalStatus, 429);
});
