import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { buildSeed } from '../data/seed';
import { getRestaurant } from '../data/restaurants';
import { PEOPLE } from '../data/people';
import type { Entry, Folder, Platform, Profile, Review, SharedList, TravelPlace } from '../types';
import type { PersistedState } from './types';

const KEY = 'mise.state.v1';

type ToastAction = { label: string; onPress: () => void };
type Toast = { message: string; action?: ToastAction } | null;

type VisitInput = {
  restaurantId: string;
  rating: number;
  spend?: number;
  notes: string;
  photos: string[];
  visitedAt: string;
  folderIds?: string[];
  favourite?: boolean;
};

type ImportInput = {
  restaurantId: string;
  platform: Platform;
  url: string;
  note: string;
  listId?: string | null;
};

type AppValue = {
  ready: boolean;
  toast: Toast;
  showToast: (message: string, action?: ToastAction) => void;
  clearToast: () => void;
  selectedCountry: string;
  setCountry: (country: string) => void;
  travel: TravelPlace;
  setTravel: (place: TravelPlace) => void;
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  entries: Entry[];
  folders: Folder[];
  favourites: Record<string, string[]>;
  following: string[];
  lists: SharedList[];
  reviews: Review[];
  getEntry: (restaurantId: string) => Entry | undefined;
  isFavourite: (restaurantId: string) => boolean;
  toggleSave: (restaurantId: string) => void;
  removeEntry: (restaurantId: string) => void;
  markVisited: (input: VisitInput) => void;
  setNote: (restaurantId: string, notes: string) => void;
  attachSource: (restaurantId: string, url: string, platform: Platform) => void;
  saveImported: (input: ImportInput) => void;
  createFolder: (name: string) => string | null;
  renameFolder: (id: string, name: string) => void;
  deleteFolder: (id: string) => void;
  toggleFolder: (restaurantId: string, folderId: string) => void;
  setFavourite: (country: string, restaurantId: string) => 'added' | 'removed' | 'full' | 'need-visit';
  removeFavourite: (country: string, restaurantId: string) => void;
  moveFavourite: (country: string, index: number, direction: -1 | 1) => void;
  replaceFavourite: (country: string, restaurantId: string, replaceId: string) => void;
  toggleFollow: (userId: string) => void;
  toggleLike: (reviewId: string) => void;
  addComment: (reviewId: string, text: string) => void;
  createList: (title: string, description: string) => string | null;
  joinList: (listId: string) => void;
  toggleVote: (listId: string, restaurantId: string) => void;
  addToList: (listId: string, restaurantId: string) => void;
  removeFromList: (listId: string, restaurantId: string) => void;
  canEditList: (list: SharedList) => boolean;
};

const AppContext = createContext<AppValue | null>(null);

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

function withEntry(prev: PersistedState, restaurantId: string, patch: Partial<Entry>): PersistedState {
  const existing = prev.entries.find((entry) => entry.restaurantId === restaurantId);
  const next: Entry = {
    status: 'want',
    savedAt: new Date().toISOString(),
    notes: '',
    photos: [],
    folderIds: [],
    ...existing,
    ...patch,
    restaurantId,
  };
  const entries = existing
    ? prev.entries.map((entry) => (entry.restaurantId === restaurantId ? next : entry))
    : [next, ...prev.entries];
  return { ...prev, entries };
}

function stripFavourite(favourites: Record<string, string[]>, restaurantId: string) {
  const next: Record<string, string[]> = {};
  for (const [country, ids] of Object.entries(favourites)) {
    next[country] = ids.filter((id) => id !== restaurantId);
  }
  return next;
}

function addListEntry(prev: PersistedState, listId: string, restaurantId: string): PersistedState {
  return {
    ...prev,
    lists: prev.lists.map((list) => {
      if (list.id !== listId) return list;
      if (list.entries.some((entry) => entry.restaurantId === restaurantId)) return list;
      return {
        ...list,
        entries: [...list.entries, { restaurantId, addedBy: 'me', votes: ['me'] }],
      };
    }),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PersistedState | null>(null);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const undoRef = useRef<{ entry: Entry; review?: Review } | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!active) return;
        if (!raw) {
          setData(buildSeed());
          return;
        }
        try {
          const parsed = JSON.parse(raw) as PersistedState;
          setData(parsed?.version === 1 ? parsed : buildSeed());
        } catch {
          setData(buildSeed());
        }
      })
      .catch(() => {
        if (active) setData(buildSeed());
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !data) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data, ready]);

  const clearToast = useCallback(() => setToast(null), []);

  const showToast = useCallback((message: string, action?: ToastAction) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, action });
    timer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  const update = useCallback((recipe: (prev: PersistedState) => PersistedState) => {
    setData((prev) => (prev ? recipe(prev) : prev));
  }, []);

  const value = useMemo<AppValue | null>(() => {
    if (!data) return null;

    const getEntry = (restaurantId: string) => data.entries.find((entry) => entry.restaurantId === restaurantId);

    const isFavourite = (restaurantId: string) =>
      Object.values(data.favourites).some((ids) => ids.includes(restaurantId));

    return {
      ready,
      toast,
      showToast,
      clearToast,
      selectedCountry: data.selectedCountry,
      travel: data.travel,
      profile: data.profile,
      entries: data.entries,
      folders: data.folders,
      favourites: data.favourites,
      following: data.following,
      lists: data.lists,
      reviews: data.reviews,
      getEntry,
      isFavourite,
      setCountry: (country) => update((prev) => ({ ...prev, selectedCountry: country })),
      setTravel: (place) => update((prev) => ({ ...prev, travel: place, selectedCountry: place.country })),
      updateProfile: (patch) => update((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } })),
      toggleSave: (restaurantId) => {
        const existing = getEntry(restaurantId);
        if (existing?.status === 'visited') {
          showToast('This place is already in your journal');
          return;
        }
        if (existing) {
          undoRef.current = { entry: existing };
          update((prev) => ({ ...prev, entries: prev.entries.filter((entry) => entry.restaurantId !== restaurantId) }));
          showToast('Removed from Want to Visit', {
            label: 'Undo',
            onPress: () => {
              const snapshot = undoRef.current;
              if (!snapshot) return;
              update((prev) =>
                prev.entries.some((entry) => entry.restaurantId === snapshot.entry.restaurantId)
                  ? prev
                  : { ...prev, entries: [snapshot.entry, ...prev.entries] },
              );
            },
          });
          return;
        }
        update((prev) => withEntry(prev, restaurantId, { status: 'want', savedAt: new Date().toISOString() }));
        showToast('Saved to Want to Visit');
      },
      removeEntry: (restaurantId) => {
        const existing = getEntry(restaurantId);
        if (!existing) return;
        const review = data.reviews.find((item) => item.userId === 'me' && item.restaurantId === restaurantId);
        undoRef.current = { entry: existing, review };
        update((prev) => ({
          ...prev,
          entries: prev.entries.filter((entry) => entry.restaurantId !== restaurantId),
          reviews: prev.reviews.filter((item) => !(item.userId === 'me' && item.restaurantId === restaurantId)),
          favourites: stripFavourite(prev.favourites, restaurantId),
        }));
        showToast(existing.status === 'visited' ? 'Removed from your journal' : 'Removed', {
          label: 'Undo',
          onPress: () => {
            const snapshot = undoRef.current;
            if (!snapshot) return;
            update((prev) => {
              if (prev.entries.some((entry) => entry.restaurantId === snapshot.entry.restaurantId)) return prev;
              return {
                ...prev,
                entries: [snapshot.entry, ...prev.entries],
                reviews: snapshot.review ? [snapshot.review, ...prev.reviews] : prev.reviews,
              };
            });
          },
        });
      },
      markVisited: (input) => {
        const restaurant = getRestaurant(input.restaurantId);
        update((prev) => {
          const existing = prev.entries.find((entry) => entry.restaurantId === input.restaurantId);
          let next = withEntry(prev, input.restaurantId, {
            status: 'visited',
            visitedAt: input.visitedAt,
            rating: input.rating,
            spend: input.spend,
            notes: input.notes,
            photos: input.photos,
            folderIds: input.folderIds ?? existing?.folderIds ?? [],
            savedAt: existing?.savedAt ?? new Date().toISOString(),
          });
          const reviewId = `rev_me_${input.restaurantId}`;
          const previous = next.reviews.find((review) => review.id === reviewId);
          const review: Review = {
            id: reviewId,
            userId: 'me',
            restaurantId: input.restaurantId,
            rating: input.rating,
            text: input.notes,
            photos: input.photos,
            spend: input.spend,
            visitedAt: input.visitedAt,
            likes: previous?.likes ?? [],
            comments: previous?.comments ?? [],
          };
          next = {
            ...next,
            reviews: previous ? next.reviews.map((item) => (item.id === reviewId ? review : item)) : [review, ...next.reviews],
          };
          if (input.favourite && restaurant) {
            const current = next.favourites[restaurant.country] ?? [];
            if (!current.includes(input.restaurantId) && current.length < 6) {
              next = {
                ...next,
                favourites: { ...next.favourites, [restaurant.country]: [...current, input.restaurantId] },
              };
            }
          }
          return next;
        });
        showToast('Saved to your journal');
      },
      setNote: (restaurantId, notes) => {
        update((prev) => {
          const next = withEntry(prev, restaurantId, { notes });
          return {
            ...next,
            reviews: next.reviews.map((review) =>
              review.userId === 'me' && review.restaurantId === restaurantId ? { ...review, text: notes } : review,
            ),
          };
        });
        showToast('Note saved');
      },
      attachSource: (restaurantId, url, platform) => {
        update((prev) => withEntry(prev, restaurantId, { sourceUrl: url, sourcePlatform: platform }));
        showToast('Clip attached');
      },
      saveImported: (input) => {
        const existing = getEntry(input.restaurantId);
        update((prev) => {
          let next = withEntry(prev, input.restaurantId, {
            status: existing?.status === 'visited' ? 'visited' : 'want',
            sourceUrl: input.url,
            sourcePlatform: input.platform,
            notes: input.note || existing?.notes || '',
            savedAt: existing?.savedAt ?? new Date().toISOString(),
          });
          if (input.listId) next = addListEntry(next, input.listId, input.restaurantId);
          return next;
        });
        showToast(existing?.status === 'visited' ? 'Clip added to your journal' : 'Saved to Want to Visit');
      },
      createFolder: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return null;
        const id = uid('folder');
        update((prev) => ({ ...prev, folders: [...prev.folders, { id, name: trimmed, createdAt: new Date().toISOString() }] }));
        showToast('Folder created');
        return id;
      },
      renameFolder: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        update((prev) => ({
          ...prev,
          folders: prev.folders.map((folder) => (folder.id === id ? { ...folder, name: trimmed } : folder)),
        }));
      },
      deleteFolder: (id) => {
        update((prev) => ({
          ...prev,
          folders: prev.folders.filter((folder) => folder.id !== id),
          entries: prev.entries.map((entry) => ({ ...entry, folderIds: entry.folderIds.filter((folderId) => folderId !== id) })),
        }));
        showToast('Folder deleted');
      },
      toggleFolder: (restaurantId, folderId) => {
        const entry = getEntry(restaurantId);
        if (!entry || entry.status !== 'visited') {
          showToast('Visit it first, then file it');
          return;
        }
        update((prev) => ({
          ...prev,
          entries: prev.entries.map((item) => {
            if (item.restaurantId !== restaurantId) return item;
            const has = item.folderIds.includes(folderId);
            return {
              ...item,
              folderIds: has ? item.folderIds.filter((id) => id !== folderId) : [...item.folderIds, folderId],
            };
          }),
        }));
      },
      setFavourite: (country, restaurantId) => {
        const entry = getEntry(restaurantId);
        if (!entry || entry.status !== 'visited') return 'need-visit';
        const current = data.favourites[country] ?? [];
        if (current.includes(restaurantId)) {
          update((prev) => ({
            ...prev,
            favourites: {
              ...prev.favourites,
              [country]: (prev.favourites[country] ?? []).filter((id) => id !== restaurantId),
            },
          }));
          showToast('Removed from your six');
          return 'removed';
        }
        if (current.length >= 6) return 'full';
        update((prev) => ({
          ...prev,
          favourites: { ...prev.favourites, [country]: [...(prev.favourites[country] ?? []), restaurantId] },
        }));
        showToast(`Added to your ${country} six`);
        return 'added';
      },
      removeFavourite: (country, restaurantId) => {
        update((prev) => ({
          ...prev,
          favourites: {
            ...prev.favourites,
            [country]: (prev.favourites[country] ?? []).filter((id) => id !== restaurantId),
          },
        }));
      },
      replaceFavourite: (country, restaurantId, replaceId) => {
        update((prev) => {
          const list = (prev.favourites[country] ?? []).filter((id) => id !== replaceId && id !== restaurantId);
          return { ...prev, favourites: { ...prev.favourites, [country]: [...list, restaurantId].slice(0, 6) } };
        });
        showToast(`Added to your ${country} six`);
      },
      moveFavourite: (country, index, direction) => {
        update((prev) => {
          const list = [...(prev.favourites[country] ?? [])];
          const nextIndex = index + direction;
          if (nextIndex < 0 || nextIndex >= list.length) return prev;
          const [item] = list.splice(index, 1);
          list.splice(nextIndex, 0, item);
          return { ...prev, favourites: { ...prev.favourites, [country]: list } };
        });
      },
      toggleFollow: (userId) => {
        const followingNow = data.following.includes(userId);
        update((prev) => ({
          ...prev,
          following: followingNow ? prev.following.filter((id) => id !== userId) : [...prev.following, userId],
        }));
        const person = PEOPLE.find((item) => item.id === userId);
        showToast(followingNow ? `Unfollowed ${person?.name ?? 'them'}` : `Following ${person?.name ?? 'them'}`);
      },
      toggleLike: (reviewId) => {
        update((prev) => ({
          ...prev,
          reviews: prev.reviews.map((review) => {
            if (review.id !== reviewId) return review;
            const liked = review.likes.includes('me');
            return { ...review, likes: liked ? review.likes.filter((id) => id !== 'me') : [...review.likes, 'me'] };
          }),
        }));
      },
      addComment: (reviewId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        update((prev) => ({
          ...prev,
          reviews: prev.reviews.map((review) =>
            review.id === reviewId
              ? {
                  ...review,
                  comments: [
                    ...review.comments,
                    { id: uid('c'), userId: 'me', text: trimmed, createdAt: new Date().toISOString() },
                  ],
                }
              : review,
          ),
        }));
      },
      createList: (title, description) => {
        const trimmed = title.trim();
        if (!trimmed) return null;
        const id = uid('list');
        update((prev) => ({
          ...prev,
          lists: [
            {
              id,
              title: trimmed,
              description: description.trim(),
              ownerId: 'me',
              collaboratorIds: [],
              entries: [],
            },
            ...prev.lists,
          ],
        }));
        showToast('Collection created');
        return id;
      },
      joinList: (listId) => {
        update((prev) => ({
          ...prev,
          lists: prev.lists.map((list) =>
            list.id === listId && !list.collaboratorIds.includes('me') && list.ownerId !== 'me'
              ? { ...list, collaboratorIds: [...list.collaboratorIds, 'me'] }
              : list,
          ),
        }));
        showToast('You joined this list');
      },
      toggleVote: (listId, restaurantId) => {
        update((prev) => ({
          ...prev,
          lists: prev.lists.map((list) => {
            if (list.id !== listId) return list;
            return {
              ...list,
              entries: list.entries.map((entry) => {
                if (entry.restaurantId !== restaurantId) return entry;
                const voted = entry.votes.includes('me');
                return { ...entry, votes: voted ? entry.votes.filter((id) => id !== 'me') : [...entry.votes, 'me'] };
              }),
            };
          }),
        }));
      },
      addToList: (listId, restaurantId) => {
        const list = data.lists.find((item) => item.id === listId);
        if (list?.entries.some((entry) => entry.restaurantId === restaurantId)) {
          showToast('Already on this list');
          return;
        }
        update((prev) => addListEntry(prev, listId, restaurantId));
        showToast('Added to the list');
      },
      removeFromList: (listId, restaurantId) => {
        update((prev) => ({
          ...prev,
          lists: prev.lists.map((list) =>
            list.id === listId
              ? { ...list, entries: list.entries.filter((entry) => entry.restaurantId !== restaurantId) }
              : list,
          ),
        }));
        showToast('Removed from the list');
      },
      canEditList: (list) => list.ownerId === 'me' || list.collaboratorIds.includes('me'),
    };
  }, [clearToast, data, ready, showToast, toast, update]);

  if (!value) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F3EEE7', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: 'Newsreader_400Regular_Italic', fontSize: 58, color: '#1C1917' }}>Mise</Text>
        <Text style={{ marginTop: 8, letterSpacing: 2, fontSize: 11, color: '#8A8178' }}>A PERSONAL FOOD JOURNAL</Text>
      </View>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used within AppProvider');
  return value;
}

export function useOptionalApp() {
  return useContext(AppContext);
}
