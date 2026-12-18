import type { TMapCoordinate } from './TMapCoordinate';

export type TMultiPolygonGeometry = {
  type: 'MultiPolygon';
  coordinates: TMapCoordinate[][][];
};
