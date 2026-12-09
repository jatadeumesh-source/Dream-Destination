const EARTH_RADIUS_KM = 6371.0088;
export function calculateHaversineDistance({ origin_lat, origin_lng, destination_lat, destination_lng }) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latDelta = radians(destination_lat - origin_lat);
  const lngDelta = radians(destination_lng - origin_lng);
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(origin_lat)) * Math.cos(radians(destination_lat)) * Math.sin(lngDelta / 2) ** 2;
  return Number((EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}
