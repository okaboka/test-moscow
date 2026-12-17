import type { YMapFeatureProps, YMapProps } from '@yandex/ymaps3-types';
import type { TMapBoundary } from '../types/TMapBoundary';

import { getCoordinateBounds, getPolygonRings } from '../lib/polygonGeometry';

export const boundaryStyle: YMapFeatureProps['style'] = {
  fill: 'rgba(29, 78, 216, 0.12)',
  stroke: [{ color: '#1d4ed8', width: 3 }],
};

export function getMapSettings(geometry: TMapBoundary['geometry']): YMapProps {
  return {
    location: {
      bounds: getCoordinateBounds(getPolygonRings(geometry).flat(2)),
    },
    margin: [24, 24, 24, 24],
    zoomRounding: 'smooth',
  };
}
