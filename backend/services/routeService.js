export function createRouteService({ fetchImpl = globalThis.fetch, env = process.env } = {}) {
  return {
    async calculate({ start, destination, mode }) {
      const apiKey = env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) return { unavailable: true };
      const travelMode = { car: "DRIVE", bike: "TWO_WHEELER", walking: "WALK" }[mode];
      const response = await fetchImpl("https://routes.googleapis.com/directions/v2:computeRoutes", {
        method: "POST", signal: AbortSignal.timeout(8000),
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey, "x-goog-fieldmask": "routes.distanceMeters,routes.duration,routes.description,routes.polyline.encodedPolyline" },
        body: JSON.stringify({ origin: { address: start }, destination: { address: destination }, travelMode }),
      });
      if (!response.ok) throw new Error(response.status === 400 ? "ROUTE_INVALID_REQUEST" : "ROUTE_PROVIDER_ERROR");
      const result = await response.json();
      const route = result.routes?.[0];
      if (!route || !Number.isFinite(route.distanceMeters) || typeof route.duration !== "string") throw new Error("ROUTE_NOT_FOUND");
      const seconds = Number.parseFloat(route.duration.replace(/s$/, ""));
      return { start, destination, mode, distance_meters: route.distanceMeters, distance_km: Number((route.distanceMeters / 1000).toFixed(1)), duration_seconds: seconds, duration: route.duration, summary: route.description || null, encoded_polyline: route.polyline?.encodedPolyline || null };
    },
  };
}

export default createRouteService();
