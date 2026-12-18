import type { TMapCoordinate } from './TMapCoordinate';

export type TPolygonGeometry = {
  type: 'Polygon';
  coordinates: TMapCoordinate[][];
};
