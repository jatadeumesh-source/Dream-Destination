import weatherService from "../services/weatherService.js";
import currencyService from "../services/currencyService.js";
import routeService from "../services/routeService.js";
import { getLocalTime } from "../services/travel/localTime.js";
import { calculateHaversineDistance } from "../services/travel/distanceCalculator.js";
import { validateCurrencyConversionQuery, validateCurrencyListQuery, validateDistanceBody, validateRouteBody, validateTimezoneQuery, validateWeatherQuery } from "../validators/travelToolsValidator.js";

const safeFailure = (label, error) => console.error(`${label} failed`, error?.name || "provider_error");
export function createTravelToolsController({ weather = weatherService, currency = currencyService, route = routeService, clock = () => new Date() } = {}) {
  return {
    weather: async (req, res) => {
      const parsed = validateWeatherQuery(req.query);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await weather.getForDestination(parsed.value.destinationId);
        if (result.missing) return res.status(404).json({ success: false, message: "Active destination not found" });
        if (result.missingCoordinates) return res.status(422).json({ success: false, message: "Weather is unavailable because this destination has no coordinates" });
        return res.json({ success: true, ...result });
      } catch (error) { safeFailure("Weather lookup", error); return res.status(error?.name === "TimeoutError" ? 504 : 502).json({ success: false, message: "Weather provider is temporarily unavailable" }); }
    },
    currencies: async (req, res) => {
      const parsed = validateCurrencyListQuery(req.query);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try { return res.json({ success: true, currencies: await currency.currencies() }); }
      catch (error) { safeFailure("Currency list", error); return res.status(error?.name === "TimeoutError" ? 504 : 502).json({ success: false, message: "Currency provider is temporarily unavailable" }); }
    },
    convert: async (req, res) => {
      const parsed = validateCurrencyConversionQuery(req.query);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await currency.convert(parsed.value);
        if (result.invalidCurrency) return res.status(422).json({ success: false, message: "Currency code is unsupported" });
        return res.json({ success: true, conversion: result });
      } catch (error) { safeFailure("Currency conversion", error); return res.status(error?.name === "TimeoutError" ? 504 : 502).json({ success: false, message: "Currency provider is temporarily unavailable" }); }
    },
    localTime: (req, res) => {
      const parsed = validateTimezoneQuery(req.query);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      return res.json({ success: true, ...getLocalTime(parsed.value.timezone, clock()) });
    },
    distance: (req, res) => {
      const parsed = validateDistanceBody(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      const distance_km = calculateHaversineDistance(parsed.value);
      return res.json({ success: true, distance_km, approximate: true, method: "haversine", unit: "km" });
    },
    route: async (req, res) => {
      const parsed = validateRouteBody(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await route.calculate(parsed.value);
        if (result.unavailable) return res.status(503).json({ success: false, message: "Route planning is unavailable because the Google Routes service is not configured" });
        return res.json({ success: true, route: result });
      } catch (error) {
        safeFailure("Route planning", error);
        if (error?.name === "TimeoutError" || error?.name === "AbortError") return res.status(504).json({ success: false, message: "Route provider request timed out" });
        if (error?.message === "ROUTE_NOT_FOUND") return res.status(404).json({ success: false, message: "No route was found for these locations" });
        if (error?.message === "ROUTE_INVALID_REQUEST") return res.status(422).json({ success: false, message: "The route provider could not resolve one or both locations" });
        return res.status(502).json({ success: false, message: "Route provider is temporarily unavailable" });
      }
    },
  };
}
const controller = createTravelToolsController();
export const getWeather = controller.weather;
export const getCurrencies = controller.currencies;
export const convertCurrency = controller.convert;
export const getLocalTimeForTimezone = controller.localTime;
export const postDistance = controller.distance;
export const postRoute = controller.route;
