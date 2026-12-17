import type { LngLat2D } from '@yandex/ymaps3-types';

import { administrativeDistricts } from '../config/administrativeDistricts';
import { createGeometryMatcher, getPolygonRings } from './polygonGeometry';

const districts = administrativeDistricts.map(({ id, name, geometry }) => ({
  id,
  name,
  contains: createGeometryMatcher(getPolygonRings(geometry)),
}));

/** Распределяет точки по округам и отдельно возвращает точки без округа. */
export function getCoordinatesByDistrict(coordinates: LngLat2D[]) {
  const groups = districts.map(({ id, name }) => ({
    id,
    name,
    coordinates: [] as LngLat2D[],
  }));
  const unassigned: LngLat2D[] = [];

  for (const point of coordinates) {
    const index = districts.findIndex((district) => district.contains(point));
    if (index === -1) unassigned.push(point);
    else groups[index].coordinates.push(point);
  }

  return { groups, unassigned };
}
