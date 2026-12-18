import type { FitBoundsOptions } from 'leaflet';
import type { TMapBounds } from '../types/TMapBounds';
import type { TMapBoundary } from '../types/TMapBoundary';

import { getCoordinateBounds, getPolygonRings } from '../lib/polygonGeometry';

export const TILE_LAYER_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_LAYER_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const mapFitBoundsOptions: FitBoundsOptions = {
  padding: [24, 24],
};

export function getBoundaryBounds(
  geometry: TMapBoundary['geometry'],
): TMapBounds {
  return getCoordinateBounds(getPolygonRings(geometry).flat(2));
}
