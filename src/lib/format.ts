import type { Price, Restaurant } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDay(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function priceLabel(price: Price) {
  return '$'.repeat(price);
}

export function money(amount: number, country: string) {
  const symbol =
    country === 'Japan'
      ? '¥'
      : country === 'South Korea'
        ? '₩'
        : country === 'Thailand'
          ? '฿'
          : country === 'Singapore'
            ? 'S$'
            : country === 'New Zealand'
              ? 'NZ$'
              : country === 'United States'
                ? '$'
                : '€';
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
}

export function compact(n: number) {
  if (n >= 10000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isOpen(restaurant: Restaurant, now = new Date()) {
  if (restaurant.closedDays.includes(now.getDay())) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  return restaurant.service.some(([open, close]) => {
    if (close === open) return true;
    if (close > open) return minutes >= open && minutes < close;
    return minutes >= open || minutes < close;
  });
}

export function param(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export function recentDays(count = 14) {
  const days: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    d.setHours(12, 0, 0, 0);
    days.push(d.toISOString());
  }
  return days;
}

export function loveLine(names: string[]) {
  if (names.length === 0) return '';
  if (names.length === 1) return `${names[0]} loves this place`;
  if (names.length === 2) return `${names[0]} and ${names[1]} love this place`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} others love this place`;
}

export function peoplePhrase(count: number, verb: string) {
  const noun = count === 1 ? 'person you follow has' : 'people you follow have';
  return `${count} ${noun} ${verb} this restaurant.`;
}
