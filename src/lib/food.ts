import { getCountry } from '../data/countries';
import { PEOPLE } from '../data/people';
import { getRestaurant, RESTAURANTS } from '../data/restaurants';
import { haversine, isOpen } from './format';
import type { Activity, Filters, Restaurant, RestaurantType } from '../types';

export const emptyFilters: Filters = {
  cuisine: null,
  priceMax: null,
  ratingMin: null,
  type: null,
  maxDistanceKm: null,
  openNow: false,
};

export function countFilters(filters: Filters) {
  return (
    (filters.cuisine ? 1 : 0) +
    (filters.priceMax ? 1 : 0) +
    (filters.ratingMin ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.maxDistanceKm ? 1 : 0) +
    (filters.openNow ? 1 : 0)
  );
}

export function matchesQuery(restaurant: Restaurant, query: string) {
  const parts = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!parts.length) return true;
  const haystack = [
    restaurant.name,
    restaurant.city,
    restaurant.country,
    restaurant.cuisine,
    restaurant.type,
    restaurant.neighbourhood,
    ...restaurant.dishes.map((dish) => dish.name),
  ]
    .join(' ')
    .toLowerCase();
  return parts.every((part) => haystack.includes(part));
}

export function applyFilters(
  restaurants: Restaurant[],
  filters: Filters,
  origin: { lat: number; lng: number },
) {
  return restaurants.filter((restaurant) => {
    if (filters.cuisine && restaurant.cuisine !== filters.cuisine) return false;
    if (filters.priceMax && restaurant.price > filters.priceMax) return false;
    if (filters.ratingMin && restaurant.rating < filters.ratingMin) return false;
    if (filters.type && restaurant.type !== filters.type) return false;
    if (filters.openNow && !isOpen(restaurant)) return false;
    if (filters.maxDistanceKm != null && haversine(origin, restaurant) > filters.maxDistanceKm) return false;
    return true;
  });
}

export function distanceOrigin(country: string | null) {
  if (!country) return null;
  const place = getCountry(country);
  return { ...place.reference, label: place.referenceCity };
}

export function buildActivity(following: string[]): Activity[] {
  const events: Activity[] = [];
  for (const person of PEOPLE) {
    if (!following.includes(person.id)) continue;
    for (const visit of person.visits) {
      events.push({
        id: `visit-${person.id}-${visit.restaurantId}`,
        userId: person.id,
        name: person.name.split(' ')[0],
        avatar: person.avatar,
        restaurantId: visit.restaurantId,
        at: visit.visitedAt,
        verb: 'visited',
      });
    }
    for (const saved of person.want) {
      events.push({
        id: `want-${person.id}-${saved.restaurantId}`,
        userId: person.id,
        name: person.name.split(' ')[0],
        avatar: person.avatar,
        restaurantId: saved.restaurantId,
        at: saved.savedAt,
        verb: 'saved',
      });
    }
  }
  return events.sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 14);
}

export function friendsLove(country: string, following: string[]) {
  const scores = new Map<string, number>();
  for (const person of PEOPLE) {
    if (!following.includes(person.id)) continue;
    for (const id of person.favourites[country] ?? []) scores.set(id, (scores.get(id) ?? 0) + 2);
    for (const visit of person.visits) {
      const restaurant = getRestaurant(visit.restaurantId);
      if (restaurant?.country === country) scores.set(restaurant.id, (scores.get(restaurant.id) ?? 0) + 1);
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => getRestaurant(id))
    .filter((restaurant): restaurant is Restaurant => Boolean(restaurant));
}

export function friendsRecent(country: string, following: string[]) {
  const seen = new Set<string>();
  const list: Restaurant[] = [];
  for (const event of buildActivity(following)) {
    if (seen.has(event.restaurantId)) continue;
    const restaurant = getRestaurant(event.restaurantId);
    if (!restaurant || restaurant.country !== country) continue;
    seen.add(restaurant.id);
    list.push(restaurant);
  }
  return list;
}

export type ExploreSection = {
  key: string;
  kicker: string;
  title: string;
  restaurants: Restaurant[];
};

export function exploreSections(country: string, following: string[]): ExploreSection[] {
  const inCountry = RESTAURANTS.filter((restaurant) => restaurant.country === country);
  const adjective = getCountry(country).adjective;
  const sections: ExploreSection[] = [];
  const add = (key: string, kicker: string, title: string, restaurants: Restaurant[]) => {
    const unique = restaurants.filter((restaurant, index, list) => list.findIndex((item) => item.id === restaurant.id) === index);
    if (unique.length >= 2) sections.push({ key, kicker, title, restaurants: unique });
  };

  add('tiktok', 'Saved from social', 'TikTok Recommended', inCountry.filter((restaurant) => restaurant.tags.includes('tiktok')));
  add('trending', 'Right now', `Trending in ${country}`, inCountry.filter((restaurant) => restaurant.tags.includes('trending')));
  add(
    'top',
    'The numbers',
    'Highest Rated on Google',
    [...inCountry].sort((a, b) => b.rating - a.rating).slice(0, 8),
  );
  add('hidden', 'Worth the detour', 'Hidden Gems', inCountry.filter((restaurant) => restaurant.tags.includes('hidden')));
  add(
    'community',
    'The wider table',
    'Popular with Food Lovers',
    [...inCountry].sort((a, b) => b.baseFavourites - a.baseFavourites).slice(0, 8),
  );
  add(
    'cafe',
    'Slow hours',
    'Cafes Worth Visiting',
    inCountry.filter((restaurant) => restaurant.type === 'Cafe' || restaurant.type === 'Bakery' || restaurant.type === 'Brunch'),
  );
  add('fine', 'A special table', 'Fine Dining', inCountry.filter((restaurant) => restaurant.type === 'Fine dining'));
  add('local', 'Where regulars go', 'Local Favourites', inCountry.filter((restaurant) => restaurant.tags.includes('local')));
  add(
    'cuisine',
    'A national craving',
    `Popular ${adjective} Cuisine`,
    inCountry.filter((restaurant) => restaurant.type !== 'Cafe' && restaurant.type !== 'Bakery' && restaurant.type !== 'Dessert'),
  );
  add('friends', 'From your circle', 'Restaurants Your Friends Love', friendsLove(country, following));
  add('recent', 'This week', 'Recently Added by People You Follow', friendsRecent(country, following));
  return sections;
}

export function categoryRestaurants(category: string, country: string | null, following: string[]) {
  const base = country ? RESTAURANTS.filter((restaurant) => restaurant.country === country) : RESTAURANTS;
  switch (category) {
    case 'tiktok':
      return base.filter((restaurant) => restaurant.tags.includes('tiktok'));
    case 'trending':
      return base.filter((restaurant) => restaurant.tags.includes('trending'));
    case 'hidden':
      return base.filter((restaurant) => restaurant.tags.includes('hidden'));
    case 'local':
      return base.filter((restaurant) => restaurant.tags.includes('local'));
    case 'cafe':
      return base.filter((restaurant) => (['Cafe', 'Bakery', 'Brunch', 'Dessert'] as RestaurantType[]).includes(restaurant.type));
    case 'fine':
      return base.filter((restaurant) => restaurant.type === 'Fine dining');
    case 'cuisine':
      return base.filter((restaurant) => restaurant.type !== 'Cafe' && restaurant.type !== 'Bakery');
    case 'top':
      return [...base].sort((a, b) => b.rating - a.rating);
    case 'community':
      return [...base].sort((a, b) => b.baseFavourites - a.baseFavourites);
    case 'friends':
      return country ? friendsLove(country, following) : [];
    case 'recent':
      return country ? friendsRecent(country, following) : [];
    default:
      return base;
  }
}

export const CATEGORY_TITLES: Record<string, string> = {
  tiktok: 'TikTok Recommended',
  trending: 'Trending',
  hidden: 'Hidden Gems',
  local: 'Local Favourites',
  cafe: 'Cafes Worth Visiting',
  fine: 'Fine Dining',
  cuisine: 'Popular Cuisine',
  top: 'Highest Rated',
  community: 'Popular with Food Lovers',
  friends: 'Restaurants Your Friends Love',
  recent: 'Recently Added by People You Follow',
};
