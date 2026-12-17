import type { generateRandomCoordinates } from '../lib/generateRandomCoordinates';
import type { getCoordinatesByDistrict } from '../lib/getCoordinatesByDistrict';

export type TMarkerDistribution = ReturnType<
  typeof getCoordinatesByDistrict
> & {
  coordinates: ReturnType<typeof generateRandomCoordinates>;
};

export type TMarkerDistributionResponse =
  | { distribution: TMarkerDistribution }
  | { error: string };
