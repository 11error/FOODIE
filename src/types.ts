export type Price = 1 | 2 | 3 | 4;

export type RestaurantType =
  | 'Fine dining'
  | 'Cafe'
  | 'Street food'
  | 'Bakery'
  | 'Dessert'
  | 'Casual'
  | 'Brunch'
  | 'Hotpot';

export type Tag = 'tiktok' | 'trending' | 'hidden' | 'local';

export type Platform = 'tiktok' | 'instagram' | 'youtube' | 'web';

export type Dish = { name: string; photo: string };

export type Restaurant = {
  id: string;
  name: string;
  city: string;
  country: string;
  cuisine: string;
  type: RestaurantType;
  price: Price;
  rating: number;
  lat: number;
  lng: number;
  address: string;
  neighbourhood: string;
  phone: string;
  website: string;
  instagram: string;
  hoursLabel: string;
  service: [number, number][];
  closedDays: number[];
  photos: string[];
  dishes: Dish[];
  description: string;
  tags: Tag[];
  featured?: boolean;
  baseSaves: number;
  baseVisits: number;
  baseFavourites: number;
};

export type Entry = {
  restaurantId: string;
  status: 'want' | 'visited';
  savedAt: string;
  visitedAt?: string;
  rating?: number;
  spend?: number;
  notes: string;
  photos: string[];
  sourceUrl?: string;
  sourcePlatform?: Platform;
  folderIds: string[];
};

export type Folder = { id: string; name: string; createdAt: string };

export type Comment = {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
};

export type Review = {
  id: string;
  userId: string;
  restaurantId: string;
  rating: number;
  text: string;
  photos: string[];
  spend?: number;
  visitedAt: string;
  likes: string[];
  comments: Comment[];
};

export type ListEntry = {
  restaurantId: string;
  addedBy: string;
  votes: string[];
};

export type SharedList = {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  collaboratorIds: string[];
  entries: ListEntry[];
};

export type Profile = {
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  city: string;
  country: string;
  followerCount: number;
};

export type PersonVisit = {
  restaurantId: string;
  rating: number;
  note: string;
  visitedAt: string;
  spend?: number;
  photos: string[];
};

export type PersonWant = { restaurantId: string; savedAt: string };

export type Person = {
  id: string;
  name: string;
  handle: string;
  bio: string;
  avatar: string;
  city: string;
  country: string;
  followerCount: number;
  followingCount: number;
  followingIds: string[];
  want: PersonWant[];
  visits: PersonVisit[];
  favourites: Record<string, string[]>;
};

export type TravelPlace = {
  name: string;
  country: string;
  lat: number;
  lng: number;
};

export type Filters = {
  cuisine: string | null;
  priceMax: Price | null;
  ratingMin: number | null;
  type: RestaurantType | null;
  maxDistanceKm: number | null;
  openNow: boolean;
};

export type Activity = {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  restaurantId: string;
  at: string;
  verb: 'visited' | 'saved';
};
