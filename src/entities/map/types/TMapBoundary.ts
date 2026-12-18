import type { TMultiPolygonGeometry } from './TMultiPolygonGeometry';
import type { TPolygonGeometry } from './TPolygonGeometry';

export type TMapBoundary = {
  title: string;
  geometry: TPolygonGeometry | TMultiPolygonGeometry;
  attribution?: {
    label: string;
    url: string;
  };
};
