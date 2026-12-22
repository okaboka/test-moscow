import { administrativeDistricts } from '../config/administrativeDistricts';
import { DISTRICT_PALETTE } from '../config/districtPalette';

const colorsByDistrictId = new Map(
  administrativeDistricts.map(({ id }, index) => [
    id,
    DISTRICT_PALETTE[index % DISTRICT_PALETTE.length],
  ]),
);
const unassignedColor =
  DISTRICT_PALETTE[administrativeDistricts.length % DISTRICT_PALETTE.length];

export function getDistrictColor(id: number | 'unassigned'): string {
  if (id === 'unassigned') return unassignedColor;

  const color = colorsByDistrictId.get(id);
  if (!color) throw new RangeError(`Неизвестный административный округ: ${id}`);

  return color;
}
