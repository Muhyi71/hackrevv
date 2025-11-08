import { LiveBusLocation, RouteStop } from '../lib/supabase';

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function calculateETA(
  busLocation: LiveBusLocation,
  stopLatitude: number,
  stopLongitude: number
): number {
  const distance = calculateDistance(
    busLocation.latitude,
    busLocation.longitude,
    stopLatitude,
    stopLongitude
  );

  const averageSpeed = busLocation.speed > 5 ? busLocation.speed : 20;

  const timeInHours = distance / averageSpeed;
  const timeInMinutes = Math.round(timeInHours * 60);

  return Math.max(timeInMinutes, 1);
}

export function findNextStops(
  busLocation: LiveBusLocation,
  routeStops: RouteStop[]
): RouteStop[] {
  const stopsWithDistance = routeStops
    .filter((rs) => rs.stops)
    .map((rs) => ({
      ...rs,
      distance: calculateDistance(
        busLocation.latitude,
        busLocation.longitude,
        rs.stops!.latitude,
        rs.stops!.longitude
      ),
    }))
    .sort((a, b) => a.distance - b.distance);

  const closestStop = stopsWithDistance[0];
  if (!closestStop) return [];

  const closestIndex = routeStops.findIndex((rs) => rs.id === closestStop.id);

  return routeStops.slice(closestIndex, closestIndex + 5);
}

export function getBusTypeColor(busType: string): string {
  switch (busType) {
    case 'ev':
      return '#10b981';
    case 'pass_holder':
      return '#3b82f6';
    case 'express':
      return '#f59e0b';
    default:
      return '#6b7280';
  }
}

export function getOccupancyColor(level: string): string {
  switch (level) {
    case 'low':
      return '#10b981';
    case 'medium':
      return '#f59e0b';
    case 'high':
      return '#ef4444';
    default:
      return '#6b7280';
  }
}
