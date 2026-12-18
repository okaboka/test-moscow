import type { TMapBounds } from '../types/TMapBounds';
import type { TMapBoundary } from '../types/TMapBoundary';
import type { TMapCoordinate } from '../types/TMapCoordinate';

/** Возвращает юго-западный и северо-восточный углы области, охватывающей все точки. */
export function getCoordinateBounds(coordinates: TMapCoordinate[]): TMapBounds {
  if (coordinates.length < 2) {
    throw new RangeError(
      'Для вычисления границ нужны как минимум две координаты.',
    );
  }

  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;

  for (const [longitude, latitude] of coordinates) {
    west = Math.min(west, longitude);
    south = Math.min(south, latitude);
    east = Math.max(east, longitude);
    north = Math.max(north, latitude);
  }

  return [
    [west, south],
    [east, north],
  ];
}

/** Возвращает кольца каждого полигона в геометрии Polygon или MultiPolygon. */
export function getPolygonRings(
  geometry: TMapBoundary['geometry'],
): TMapCoordinate[][][] {
  return geometry.type === 'Polygon'
    ? [geometry.coordinates]
    : geometry.coordinates;
}

/** Определяет попадание точки внутрь кольца по числу пересечений луча с его рёбрами. */
function isInsideRing(
  [longitude, latitude]: TMapCoordinate,
  ring: TMapCoordinate[],
): boolean {
  let inside = false;

  for (
    let index = 0, previous = ring.length - 1;
    index < ring.length;
    previous = index++
  ) {
    const [startLng, startLat] = ring[previous];
    const [endLng, endLat] = ring[index];

    if (startLat > latitude !== endLat > latitude) {
      const crossingLng =
        startLng +
        ((latitude - startLat) * (endLng - startLng)) / (endLat - startLat);
      if (longitude < crossingLng) inside = !inside;
    }
  }

  return inside;
}

/** Подготавливает проверку попадания точки в любой полигон с учётом внутренних вырезов. */
export function createGeometryMatcher(
  polygons: TMapCoordinate[][][],
): (point: TMapCoordinate) => boolean {
  const contains = polygons
    .filter(([outerRing]) => outerRing?.length >= 4)
    .map(([outerRing, ...holes]) => {
      const [[west, south], [east, north]] = getCoordinateBounds(outerRing);

      return (point: TMapCoordinate) => {
        const [longitude, latitude] = point;

        return (
          longitude >= west &&
          longitude <= east &&
          latitude >= south &&
          latitude <= north &&
          isInsideRing(point, outerRing) &&
          !holes.some((ring) => isInsideRing(point, ring))
        );
      };
    });

  return (point) => contains.some((matches) => matches(point));
}
