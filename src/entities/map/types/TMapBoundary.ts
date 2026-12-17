import type {
  MultiPolygonGeometry,
  PolygonGeometry,
} from '@yandex/ymaps3-types';

export type TMapBoundary = {
  title: string;
  geometry: PolygonGeometry | MultiPolygonGeometry;
  attribution?: {
    label: string;
    url: string;
  };
};
