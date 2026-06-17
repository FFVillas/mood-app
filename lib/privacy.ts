import type { Coordinates } from './moodTypes';

const EARTH_RADIUS_KM = 6371;

export const DEFAULT_MIN_PRIVACY_RADIUS_KM = 2;
export const DEFAULT_MAX_PRIVACY_RADIUS_KM = 5;

type RandomSource = () => number;

export type FuzzLocationOptions = {
  minRadiusKm?: number;
  maxRadiusKm?: number;
  random?: RandomSource;
};

export type FuzzedLocation = Coordinates & {
  privacyRadiusKm: number;
  offsetKm: number;
};

export function fuzzLocation(
  coordinates: Coordinates,
  options: FuzzLocationOptions = {},
): FuzzedLocation {
  const random = options.random ?? Math.random;
  const minRadiusKm = options.minRadiusKm ?? DEFAULT_MIN_PRIVACY_RADIUS_KM;
  const maxRadiusKm = options.maxRadiusKm ?? DEFAULT_MAX_PRIVACY_RADIUS_KM;

  if (minRadiusKm <= 0 || maxRadiusKm < minRadiusKm) {
    throw new Error('Invalid privacy radius bounds.');
  }

  const privacyRadiusKm = lerp(minRadiusKm, maxRadiusKm, random());
  const offsetKm = lerp(minRadiusKm * 0.35, privacyRadiusKm, random());
  const bearingRad = random() * Math.PI * 2;

  return {
    ...destinationPoint(coordinates, offsetKm, bearingRad),
    privacyRadiusKm,
    offsetKm,
  };
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const deltaLat = toRad(b.latitude - a.latitude);
  const deltaLon = toRad(b.longitude - a.longitude);

  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function destinationPoint(
  start: Coordinates,
  distance: number,
  bearingRad: number,
): Coordinates {
  const angularDistance = distance / EARTH_RADIUS_KM;
  const lat1 = toRad(start.latitude);
  const lon1 = toRad(start.longitude);

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angularDistance) +
      Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearingRad),
  );

  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(angularDistance) * Math.cos(lat1),
      Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2),
    );

  return {
    latitude: toDeg(lat2),
    longitude: normalizeLongitude(toDeg(lon2)),
  };
}

function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * clamp(amount, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toRad(value: number): number {
  return (value * Math.PI) / 180;
}

function toDeg(value: number): number {
  return (value * 180) / Math.PI;
}

function normalizeLongitude(value: number): number {
  if (value > 180) return value - 360;
  if (value < -180) return value + 360;
  return value;
}
