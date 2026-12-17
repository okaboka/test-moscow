import type { TMarkerDistributionResponse } from '../types/TMarkerDistribution';

import { generateRandomCoordinates } from './generateRandomCoordinates';
import { getCoordinatesByDistrict } from './getCoordinatesByDistrict';

self.addEventListener('message', ({ data }) => {
  if (data !== 'refresh') return;

  let response: TMarkerDistributionResponse;

  try {
    const coordinates = generateRandomCoordinates();

    response = {
      distribution: { coordinates, ...getCoordinatesByDistrict(coordinates) },
    };
  } catch (error) {
    response = {
      error:
        error instanceof Error
          ? error.message
          : 'Не удалось рассчитать распределение точек.',
    };
  }

  self.postMessage(response);
});
