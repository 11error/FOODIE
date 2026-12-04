import type { Entry, Folder, Profile, Review, SharedList, TravelPlace } from '../types';

export type PersistedState = {
  version: 1;
  selectedCountry: string;
  travel: TravelPlace;
  profile: Profile;
  entries: Entry[];
  folders: Folder[];
  favourites: Record<string, string[]>;
  following: string[];
  lists: SharedList[];
  reviews: Review[];
};
