import type { TravelPlace } from '../types';

export type Country = {
  name: string;
  code: string;
  lat: number;
  lng: number;
  mapZoom: number;
  referenceCity: string;
  reference: { lat: number; lng: number };
  adjective: string;
};

export const COUNTRIES: Country[] = [
  { name: 'Japan', code: 'JP', lat: 36.4, lng: 138.2, mapZoom: 6.2, referenceCity: 'Tokyo', reference: { lat: 35.68, lng: 139.76 }, adjective: 'Japanese' },
  { name: 'Singapore', code: 'SG', lat: 1.35, lng: 103.82, mapZoom: 78, referenceCity: 'Singapore', reference: { lat: 1.35, lng: 103.82 }, adjective: 'Singaporean' },
  { name: 'South Korea', code: 'KR', lat: 36.4, lng: 127.9, mapZoom: 7.4, referenceCity: 'Seoul', reference: { lat: 37.57, lng: 126.98 }, adjective: 'Korean' },
  { name: 'Italy', code: 'IT', lat: 42.7, lng: 12.4, mapZoom: 5.8, referenceCity: 'Rome', reference: { lat: 41.9, lng: 12.49 }, adjective: 'Italian' },
  { name: 'France', code: 'FR', lat: 46.6, lng: 2.4, mapZoom: 6.2, referenceCity: 'Paris', reference: { lat: 48.86, lng: 2.35 }, adjective: 'French' },
  { name: 'Thailand', code: 'TH', lat: 14.2, lng: 100.8, mapZoom: 6.4, referenceCity: 'Bangkok', reference: { lat: 13.75, lng: 100.52 }, adjective: 'Thai' },
  { name: 'New Zealand', code: 'NZ', lat: -41.2, lng: 173.5, mapZoom: 5.2, referenceCity: 'Auckland', reference: { lat: -36.85, lng: 174.76 }, adjective: 'New Zealand' },
  { name: 'United States', code: 'US', lat: 39.5, lng: -98.3, mapZoom: 3.1, referenceCity: 'New York', reference: { lat: 40.74, lng: -74.0 }, adjective: 'American' },
  { name: 'United Kingdom', code: 'GB', lat: 54.2, lng: -2.6, mapZoom: 6.5, referenceCity: 'London', reference: { lat: 51.51, lng: -0.13 }, adjective: 'British' },
  { name: 'Ireland', code: 'IE', lat: 53.2, lng: -8.0, mapZoom: 7, referenceCity: 'Dublin', reference: { lat: 53.35, lng: -6.26 }, adjective: 'Irish' },
  { name: 'Spain', code: 'ES', lat: 40.2, lng: -3.7, mapZoom: 5.6, referenceCity: 'Madrid', reference: { lat: 40.42, lng: -3.7 }, adjective: 'Spanish' },
  { name: 'Portugal', code: 'PT', lat: 39.6, lng: -8.2, mapZoom: 7, referenceCity: 'Lisbon', reference: { lat: 38.72, lng: -9.14 }, adjective: 'Portuguese' },
  { name: 'Germany', code: 'DE', lat: 51.1, lng: 10.4, mapZoom: 6, referenceCity: 'Berlin', reference: { lat: 52.52, lng: 13.4 }, adjective: 'German' },
  { name: 'Netherlands', code: 'NL', lat: 52.2, lng: 5.4, mapZoom: 8, referenceCity: 'Amsterdam', reference: { lat: 52.37, lng: 4.9 }, adjective: 'Dutch' },
  { name: 'Belgium', code: 'BE', lat: 50.5, lng: 4.5, mapZoom: 9, referenceCity: 'Brussels', reference: { lat: 50.85, lng: 4.35 }, adjective: 'Belgian' },
  { name: 'Switzerland', code: 'CH', lat: 46.8, lng: 8.2, mapZoom: 8, referenceCity: 'Zurich', reference: { lat: 47.37, lng: 8.54 }, adjective: 'Swiss' },
  { name: 'Austria', code: 'AT', lat: 47.6, lng: 14.3, mapZoom: 7, referenceCity: 'Vienna', reference: { lat: 48.21, lng: 16.37 }, adjective: 'Austrian' },
  { name: 'Greece', code: 'GR', lat: 39.1, lng: 22.4, mapZoom: 6, referenceCity: 'Athens', reference: { lat: 37.98, lng: 23.73 }, adjective: 'Greek' },
  { name: 'Denmark', code: 'DK', lat: 56.1, lng: 10.2, mapZoom: 6.5, referenceCity: 'Copenhagen', reference: { lat: 55.68, lng: 12.57 }, adjective: 'Danish' },
  { name: 'Sweden', code: 'SE', lat: 62.8, lng: 16.2, mapZoom: 4, referenceCity: 'Stockholm', reference: { lat: 59.33, lng: 18.07 }, adjective: 'Swedish' },
  { name: 'Norway', code: 'NO', lat: 64.5, lng: 12.5, mapZoom: 3.6, referenceCity: 'Oslo', reference: { lat: 59.91, lng: 10.75 }, adjective: 'Norwegian' },
  { name: 'Iceland', code: 'IS', lat: 64.9, lng: -18.6, mapZoom: 6, referenceCity: 'Reykjavík', reference: { lat: 64.15, lng: -21.94 }, adjective: 'Icelandic' },
  { name: 'Turkey', code: 'TR', lat: 39.1, lng: 35.2, mapZoom: 5.5, referenceCity: 'Istanbul', reference: { lat: 41.01, lng: 28.98 }, adjective: 'Turkish' },
  { name: 'Morocco', code: 'MA', lat: 31.8, lng: -6.0, mapZoom: 5.5, referenceCity: 'Marrakesh', reference: { lat: 31.63, lng: -8.01 }, adjective: 'Moroccan' },
  { name: 'United Arab Emirates', code: 'AE', lat: 24.2, lng: 54.3, mapZoom: 7, referenceCity: 'Dubai', reference: { lat: 25.2, lng: 55.27 }, adjective: 'Emirati' },
  { name: 'South Africa', code: 'ZA', lat: -29.0, lng: 24.5, mapZoom: 4.5, referenceCity: 'Cape Town', reference: { lat: -33.93, lng: 18.42 }, adjective: 'South African' },
  { name: 'India', code: 'IN', lat: 22.5, lng: 79.0, mapZoom: 4.2, referenceCity: 'Mumbai', reference: { lat: 19.08, lng: 72.88 }, adjective: 'Indian' },
  { name: 'China', code: 'CN', lat: 35.5, lng: 104.0, mapZoom: 3.6, referenceCity: 'Shanghai', reference: { lat: 31.23, lng: 121.47 }, adjective: 'Chinese' },
  { name: 'Taiwan', code: 'TW', lat: 23.7, lng: 121.0, mapZoom: 8, referenceCity: 'Taipei', reference: { lat: 25.03, lng: 121.57 }, adjective: 'Taiwanese' },
  { name: 'Hong Kong', code: 'HK', lat: 22.35, lng: 114.15, mapZoom: 40, referenceCity: 'Hong Kong', reference: { lat: 22.32, lng: 114.17 }, adjective: 'Hong Kong' },
  { name: 'Vietnam', code: 'VN', lat: 15.8, lng: 107.8, mapZoom: 5.5, referenceCity: 'Hanoi', reference: { lat: 21.03, lng: 105.85 }, adjective: 'Vietnamese' },
  { name: 'Malaysia', code: 'MY', lat: 4.2, lng: 108.0, mapZoom: 5.5, referenceCity: 'Kuala Lumpur', reference: { lat: 3.14, lng: 101.69 }, adjective: 'Malaysian' },
  { name: 'Indonesia', code: 'ID', lat: -2.5, lng: 118.0, mapZoom: 3.8, referenceCity: 'Jakarta', reference: { lat: -6.21, lng: 106.85 }, adjective: 'Indonesian' },
  { name: 'Australia', code: 'AU', lat: -25.5, lng: 134.2, mapZoom: 3.6, referenceCity: 'Sydney', reference: { lat: -33.87, lng: 151.21 }, adjective: 'Australian' },
  { name: 'Canada', code: 'CA', lat: 56.1, lng: -106.3, mapZoom: 2.4, referenceCity: 'Toronto', reference: { lat: 43.65, lng: -79.38 }, adjective: 'Canadian' },
  { name: 'Mexico', code: 'MX', lat: 23.6, lng: -102.3, mapZoom: 4.4, referenceCity: 'Mexico City', reference: { lat: 19.43, lng: -99.13 }, adjective: 'Mexican' },
  { name: 'Brazil', code: 'BR', lat: -10.8, lng: -53.0, mapZoom: 3.3, referenceCity: 'São Paulo', reference: { lat: -23.55, lng: -46.63 }, adjective: 'Brazilian' },
  { name: 'Argentina', code: 'AR', lat: -35.4, lng: -65.0, mapZoom: 3.6, referenceCity: 'Buenos Aires', reference: { lat: -34.6, lng: -58.38 }, adjective: 'Argentinian' },
  { name: 'Chile', code: 'CL', lat: -35.5, lng: -71.5, mapZoom: 3.4, referenceCity: 'Santiago', reference: { lat: -33.45, lng: -70.66 }, adjective: 'Chilean' },
  { name: 'Peru', code: 'PE', lat: -9.2, lng: -75.0, mapZoom: 4.5, referenceCity: 'Lima', reference: { lat: -12.05, lng: -77.04 }, adjective: 'Peruvian' },
];

export function getCountry(name: string) {
  return COUNTRIES.find((country) => country.name === name) ?? COUNTRIES[0];
}

export const PREVIEW_CITIES: TravelPlace[] = [
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  { name: 'Kyoto', country: 'Japan', lat: 35.0116, lng: 135.7681 },
  { name: 'Osaka', country: 'Japan', lat: 34.6937, lng: 135.5023 },
  { name: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978 },
  { name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  { name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { name: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
  { name: 'Milan', country: 'Italy', lat: 45.4642, lng: 9.19 },
  { name: 'Florence', country: 'Italy', lat: 43.7696, lng: 11.2558 },
  { name: 'Auckland', country: 'New Zealand', lat: -36.8509, lng: 174.7645 },
  { name: 'Queenstown', country: 'New Zealand', lat: -45.0312, lng: 168.6626 },
  { name: 'New York', country: 'United States', lat: 40.7359, lng: -74.0036 },
  { name: 'Los Angeles', country: 'United States', lat: 34.0622, lng: -118.2437 },
  { name: 'San Francisco', country: 'United States', lat: 37.7879, lng: -122.4074 },
];
