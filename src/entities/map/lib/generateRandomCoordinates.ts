import type { TMapBoundary } from '../types/TMapBoundary';
import type { TMapCoordinate } from '../types/TMapCoordinate';

import { boundary } from '../config/boundary';
import {
  createGeometryMatcher,
  getCoordinateBounds,
  getPolygonRings,
} from './polygonGeometry';

const POINT_COUNT = 100;
const MAX_ATTEMPTS = 100_000;

/** Генерирует 100 случайных точек внутри заданной границы. По умолчанию используется граница города. */
export function generateRandomCoordinates(
  geometry: TMapBoundary['geometry'] = boundary.geometry,
): TMapCoordinate[] {
  const polygons = getPolygonRings(geometry);
  const outerCoordinates = polygons.flatMap(([outerRing]) => outerRing ?? []);

  if (outerCoordinates.length < 4) {
    throw new RangeError(
      'Для генерации координат нужна граница с ненулевой площадью.',
    );
  }

  const [[west, south], [east, north]] = getCoordinateBounds(outerCoordinates);

  const isInsideBoundary = createGeometryMatcher(polygons);
  const points: TMapCoordinate[] = [];

  for (
    let attempt = 0;
    attempt < MAX_ATTEMPTS && points.length < POINT_COUNT;
    attempt++
  ) {
    const point: TMapCoordinate = [
      west + Math.random() * (east - west),
      south + Math.random() * (north - south),
    ];

    if (isInsideBoundary(point)) points.push(point);
  }

  if (points.length !== POINT_COUNT) {
    throw new RangeError(
      'Не удалось сгенерировать 100 координат внутри заданной границы.',
    );
  }

  return points;
}
