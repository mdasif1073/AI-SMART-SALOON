import { getDistance } from "geolib";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export async function getUserCoordinates(): Promise<Coordinates> {
  try {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();
    if (data.latitude && data.longitude) {
      return { latitude: data.latitude, longitude: data.longitude };
    }
  } catch (error) {
    console.warn("IP geolocation failed, using fallback coordinates.");
  }
  // Fallback to a default coordinate (e.g., central location or specific city)
  return { latitude: 12.9716, longitude: 77.5946 }; // Default: Bangalore
}

export function calculateDistanceInKm(coord1: Coordinates, coord2: Coordinates): number {
  // getDistance returns meters
  const distanceInMeters = getDistance(coord1, coord2);
  return distanceInMeters / 1000;
}
