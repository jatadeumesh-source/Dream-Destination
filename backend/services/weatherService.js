import db from "../config/database.js";

const cache = new Map();
const TTL = 10 * 60 * 1000;
const codeLabels = { 0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast", 45: "Fog", 48: "Depositing Rime Fog", 51: "Light Drizzle", 53: "Drizzle", 55: "Heavy Drizzle", 61: "Light Rain", 63: "Rain", 65: "Heavy Rain", 71: "Light Snow", 73: "Snow", 75: "Heavy Snow", 80: "Rain Showers", 81: "Rain Showers", 82: "Heavy Rain Showers", 95: "Thunderstorm" };
const iconFor = (code) => code === 0 ? "☀️" : code <= 2 ? "⛅" : code === 3 ? "☁️" : code >= 95 ? "⛈️" : code >= 71 ? "🌨️" : code >= 45 ? "🌫️" : "🌦️";

export function createWeatherService({ database = db, fetchImpl = globalThis.fetch, env = process.env, now = Date.now } = {}) {
  return {
    async getForDestination(destinationId) {
      const [rows] = await database.execute("SELECT id, name, latitude, longitude FROM destinations WHERE id = ? AND status = 'active' LIMIT 1", [destinationId]);
      const destination = rows[0];
      if (!destination) return { missing: true };
      if (destination.latitude == null || destination.longitude == null) return { missingCoordinates: true };
      const key = `${destinationId}:${destination.latitude},${destination.longitude}`;
      const found = cache.get(key);
      if (found && found.expires > now()) return found.value;
      const base = (env.OPEN_METEO_BASE_URL || "https://api.open-meteo.com/v1").replace(/\/$/, "");
      const url = new URL(`${base}/forecast`);
      url.search = new URLSearchParams({ latitude: String(destination.latitude), longitude: String(destination.longitude), current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility", daily: "weather_code,temperature_2m_max,temperature_2m_min", forecast_days: "5", timezone: "auto" }).toString();
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } });
      if (!response.ok) throw new Error("WEATHER_PROVIDER_ERROR");
      const data = await response.json();
      const current = data.current;
      const daily = data.daily;
      if (!current || !daily || !Array.isArray(daily.time) || daily.time.length < 5) throw new Error("WEATHER_PROVIDER_INVALID_RESPONSE");
      const dates = daily.time;
      const value = {
        destination: { id: destination.id, name: destination.name },
        temperature: current.temperature_2m, condition: codeLabels[current.weather_code] || "Unknown", icon: iconFor(current.weather_code),
        feelsLike: current.apparent_temperature, humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m, visibility: current.visibility == null ? null : Math.round(current.visibility / 1000),
        high: daily.temperature_2m_max[0], low: daily.temperature_2m_min[0],
        forecast: dates.map((date, index) => ({ day: index === 0 ? "Today" : new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`)), date, icon: iconFor(daily.weather_code[index]), high: daily.temperature_2m_max[index], low: daily.temperature_2m_min[index], condition: codeLabels[daily.weather_code[index]] || "Unknown" })),
        units: { temperature: data.current_units?.temperature_2m || "°C", wind: data.current_units?.wind_speed_10m || "km/h", visibility: "km" },
        fetchedAt: new Date(now()).toISOString(),
      };
      cache.set(key, { value, expires: now() + TTL });
      return value;
    },
  };
}

export default createWeatherService();
