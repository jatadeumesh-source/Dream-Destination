import express from "express";
import { convertCurrency, getCurrencies, getLocalTimeForTimezone, getWeather, postDistance, postRoute } from "../controllers/travelToolsController.js";
import { travelCurrencyLimiter, travelDistanceLimiter, travelLocalTimeLimiter, travelRouteLimiter, travelWeatherLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();
router.get("/weather", travelWeatherLimiter, getWeather);
router.get("/currency/currencies", travelCurrencyLimiter, getCurrencies);
router.get("/currency/convert", travelCurrencyLimiter, convertCurrency);
router.get("/local-time", travelLocalTimeLimiter, getLocalTimeForTimezone);
router.post("/distance", travelDistanceLimiter, postDistance);
router.post("/route", travelRouteLimiter, postRoute);
export default router;
