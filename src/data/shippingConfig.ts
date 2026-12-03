export const RELAY_NETWORK_CODE = 'MONR_NETWORK';

export const BOXTAL_PARCEL_MAP_SCRIPT_URL =
  'https://maps.boxtal.com/app/v3/assets/dependencies/@boxtal/parcel-point-map/dist/index.global.js';

export interface SelectedRelayPoint {
  code: string;
  name: string;
  address: string;
  zipCode: string;
  city: string;
}

export const formatRelayPointSummary = (point: SelectedRelayPoint): string => {
  const cpCity = [point.zipCode, point.city].filter(Boolean).join(' ');
  return [point.code, point.name, point.address, cpCity].filter(Boolean).join(' – ');
};
