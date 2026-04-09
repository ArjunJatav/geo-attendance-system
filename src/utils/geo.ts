import {getDistance} from 'geolib';

export function getDistanceInMeters(
  fromLatitude: number,
  fromLongitude: number,
  toLatitude: number,
  toLongitude: number,
): number {
  return getDistance(
    {latitude: fromLatitude, longitude: fromLongitude},
    {latitude: toLatitude, longitude: toLongitude},
  );
}
