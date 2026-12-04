import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FolderEditor, ListEditor, NoteEditor } from '../../components/editors';
import { Icon } from '../../components/Icon';
import { Sheet } from '../../components/FilterSheet';
import { RestaurantRow } from '../../components/RestaurantCard';
import { Button, Chip, Photo, SearchField, Segmented, useTopInset } from '../../components/ui';
import { getRestaurant } from '../../data/restaurants';
import { formatDate, param, priceLabel } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../../theme';
import { noOutline } from '../../components/ui';

export default function FoodScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const initial = param(params.tab);
  const top = useTopInset();
  const app = useApp();
  const [tab, setTab] = useState(initial === 'visited' || initial === 'favourites' ? initial : 'want');
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [listFor, setListFor] = useState<string | null>(null);
  const [creating, setCreating] = useState<'folder' | 'list' | null>(null);
  const [draft, setDraft] = useState('');
  const [ordering, setOrdering] = useState(false);

  const visited = app.entries.filter((entry) => entry.status === 'visited');
  const wants = app.entries.filter((entry) => entry.status === 'want');
  const countries = useMemo(() => {
    const source = tab === 'want' ? wants : visited;
    return [...new Set(source.map((entry) => getRestaurant(entry.restaurantId)?.country).filter(Boolean) as string[])];
  }, [tab, visited, wants]);

  function visible(entries: typeof wants) {
    return entries.filter((entry) => {
      const restaurant = getRestaurant(entry.restaurantId);
      if (!restaurant) return false;
      if (country && restaurant.country !== country) return false;
      if (!query.trim()) return true;
      const hay = `${restaurant.name} ${restaurant.city} ${restaurant.cuisine} ${entry.notes}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    });
  }

  const myLists = app.lists.filter((list) => list.ownerId === 'me' || list.collaboratorIds.includes('me'));
  const favouriteCountries = [...new Set([
    ...visited.map((entry) => getRestaurant(entry.restaurantId)?.country).filter(Boolean) as string[],
    ...Object.keys(app.favourites),
  ])];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={{ paddingTop: top + 12, paddingHorizontal: 20 }}>
          <Text style={textType.kicker}>Library</Text>
          <Text style={textType.title}>My Food</Text>
        </View>
        <View style={{ marginTop: 12 }}>
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { id: 'want', label: 'Want to Visit' },
              { id: 'visited', label: 'Visited' },
              { id: 'favourites', label: 'Favourites' },
            ]}
          />
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder={tab === 'favourites' ? 'Search your six' : 'Search your places'} />
        </View>
        {tab !== 'favourites' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}>
            <Chip label="All countries" active={!country} onPress={() => setCountry(null)} />
            {countries.map((name) => (
              <Chip key={name} label={name} active={country === name} onPress={() => setCountry(country === name ? null : name)} />
            ))}
          </ScrollView>
        ) : null}

        {tab === 'want' ? (
          <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={textType.heading}>Collections</Text>
              <Pressable onPress={() => setCreating('list')}><Text style={{ color: colors.inkSoft }}>New</Text></Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 12 }}>
              {myLists.map((list) => (
                <Pressable key={list.id} onPress={() => router.push(`/collection/${list.id}`)} style={({ pressed }) => [{ width: 180 }, pressedStyle(pressed)]}>
                  <Photo uri={coverFor(list.entries[0]?.restaurantId)} style={{ width: 180, height: 120, borderRadius: 16, backgroundColor: colors.bgDeep }} />
                  <Text style={{ fontFamily: font.serif, fontSize: 16, marginTop: 8 }} numberOfLines={1}>{list.title}</Text>
                  <Text style={textType.meta}>{list.entries.length === 1 ? '1 place' : `${list.entries.length} places`}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {visible(wants).map((entry) => {
              const restaurant = getRestaurant(entry.restaurantId);
              if (!restaurant) return null;
              return (
                <RestaurantRow
                  key={entry.restaurantId}
                  id={entry.restaurantId}
                  detail={[entry.sourcePlatform ? platformName(entry.sourcePlatform) : null, `Saved ${formatDate(entry.savedAt)}`, entry.notes].filter(Boolean).join(' · ')}
                  right={<Pressable onPress={() => setMenuId(entry.restaurantId)} hitSlop={8}><Icon name="more" /></Pressable>}
                />
              );
            })}
            {!visible(wants).length ? <Text style={[textType.body, { marginTop: 12 }]}>Nothing saved in this view. Add a place from Explore, or paste a clip.</Text> : null}
          </View>
        ) : null}

        {tab === 'visited' ? (
          <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={textType.heading}>Folders</Text>
              <Pressable onPress={() => setCreating('folder')}><Text style={{ color: colors.inkSoft }}>New</Text></Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 12 }}>
              {app.folders.map((folder) => {
                const count = visited.filter((entry) => entry.folderIds.includes(folder.id)).length;
                const cover = visited.find((entry) => entry.folderIds.includes(folder.id));
                return (
                  <Pressable key={folder.id} onPress={() => router.push(`/folder/${folder.id}`)} style={{ width: 150 }}>
                    <Photo uri={coverFor(cover?.restaurantId)} style={{ width: 150, height: 110, borderRadius: 16 }} />
                    <Text style={{ fontFamily: font.serif, fontSize: 16, marginTop: 8 }}>{folder.name}</Text>
                    <Text style={textType.meta}>{count === 1 ? '1 place' : `${count} places`}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={[textType.kicker, { marginTop: 8 }]}>Journal</Text>
            {visible([...visited].sort((a, b) => (a.visitedAt ?? '').localeCompare(b.visitedAt ?? '') * -1)).map((entry) => {
              const restaurant = getRestaurant(entry.restaurantId);
              if (!restaurant) return null;
              const photo = entry.photos[0] ?? restaurant.photos[0];
              return (
                <Pressable key={entry.restaurantId} onPress={() => router.push(`/restaurant/${entry.restaurantId}`)} style={{ marginTop: 18 }}>
                  <Photo uri={photo} style={{ width: '100%', height: 230, borderRadius: 18 }} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                    <Text style={textType.meta}>{entry.visitedAt ? formatDate(entry.visitedAt) : ''}</Text>
                    <Pressable onPress={() => router.push(`/review/${entry.restaurantId}`)}><Text style={{ color: colors.inkSoft }}>Edit</Text></Pressable>
                  </View>
                  <Text style={{ fontFamily: font.serif, fontSize: 26, color: colors.ink }}>{restaurant.name}</Text>
                  <Text style={textType.meta}>{restaurant.city} · {entry.rating ?? '–'}/5</Text>
                  {entry.notes ? <Text style={[textType.body, { marginTop: 6 }]} numberOfLines={3}>{entry.notes}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {tab === 'favourites' ? (
          <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[textType.body, { flex: 1 }]}>Six tables, for every country you have eaten in. A short list is still a list.</Text>
              <Pressable onPress={() => setOrdering((value) => !value)}><Text style={{ color: colors.ink }}>{ordering ? 'Done' : 'Reorder'}</Text></Pressable>
            </View>
            {favouriteCountries.map((name) => {
              const all = app.favourites[name] ?? [];
              const needle = query.trim().toLowerCase();
              const rows = needle
                ? all.flatMap((id, index) => {
                    const restaurant = getRestaurant(id);
                    if (!restaurant) return [];
                    const hay = `${restaurant.name} ${restaurant.city}`.toLowerCase();
                    return hay.includes(needle) ? [{ id, index }] : [];
                  })
                : Array.from({ length: 6 }, (_, index) => ({ id: all[index] ?? null, index }));
              if (needle && !rows.length) return null;
              return (
                <View key={name} style={{ marginTop: 22 }}>
                  <Text style={textType.heading}>{name}</Text>
                  {rows.map(({ id, index }, row) => {
                    if (!id) {
                      return (
                        <Pressable key={`${name}-empty-${index}`} onPress={() => router.push(`/search?country=${encodeURIComponent(name)}&pick=favourite`)} style={{ paddingVertical: 12, borderTopWidth: row ? 1 : 0, borderColor: colors.line }}>
                          <Text style={{ color: colors.mute }}>{String(index + 1).padStart(2, '0')}   Add a favourite</Text>
                        </Pressable>
                      );
                    }
                    const restaurant = getRestaurant(id);
                    if (!restaurant) return null;
                    return (
                      <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: row ? 1 : 0, borderColor: colors.line }}>
                        <Text style={{ width: 28, fontFamily: font.serif, color: colors.mute }}>{String(index + 1).padStart(2, '0')}</Text>
                        <View style={{ flex: 1 }}>
                          <RestaurantRow id={id} detail={`${restaurant.city} · ${priceLabel(restaurant.price)}`} />
                        </View>
                        {ordering && !needle ? (
                          <View>
                            <Pressable accessibilityLabel={`Move ${restaurant.name} up`} onPress={() => app.moveFavourite(name, index, -1)}><Icon name="chevron" dir="up" size={16} /></Pressable>
                            <Pressable accessibilityLabel={`Move ${restaurant.name} down`} onPress={() => app.moveFavourite(name, index, 1)}><Icon name="chevron" dir="down" size={16} /></Pressable>
                          </View>
                        ) : null}
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <Sheet visible={Boolean(menuId)} onClose={() => setMenuId(null)}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 24 }}>
          <Text style={textType.heading}>{menuId ? getRestaurant(menuId)?.name : ''}</Text>
          {menuId ? (
            <View style={{ marginTop: 8 }}>
              <MenuRow label="Add a note" onPress={() => { setNoteId(menuId); setMenuId(null); }} />
              <MenuRow label="Mark as visited" onPress={() => { const id = menuId; setMenuId(null); router.push(`/review/${id}`); }} />
              <MenuRow label="Add to a collection" onPress={() => { setListFor(menuId); setMenuId(null); }} />
              <MenuRow label="Remove" onPress={() => { app.removeEntry(menuId); setMenuId(null); }} />
            </View>
          ) : null}
        </View>
      </Sheet>
      {noteId ? <NoteEditor restaurantId={noteId} visible onClose={() => setNoteId(null)} /> : null}
      {folderId ? <FolderEditor restaurantId={folderId} visible onClose={() => setFolderId(null)} /> : null}
      {listFor ? <ListEditor restaurantId={listFor} visible onClose={() => setListFor(null)} /> : null}
      <Sheet visible={creating !== null} onClose={() => setCreating(null)}>
        <View style={{ padding: 20, gap: 12 }}>
          <Text style={textType.heading}>{creating === 'folder' ? 'New folder' : 'New collection'}</Text>
          <TextInput value={draft} onChangeText={setDraft} placeholder="Name" placeholderTextColor={colors.mute} style={[{ fontSize: 18, color: colors.ink, paddingVertical: 8 }, noOutline]} />
          <Button
            label="Create"
            onPress={() => {
              if (creating === 'folder') app.createFolder(draft);
              if (creating === 'list') {
                const id = app.createList(draft, '');
                if (id) router.push(`/collection/${id}`);
              }
              setDraft('');
              setCreating(null);
            }}
          />
        </View>
      </Sheet>
    </View>
  );
}

function MenuRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line }}>
      <Text style={{ fontSize: 16, color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}

function coverFor(id?: string) {
  return (id && getRestaurant(id)?.photos[0]) || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80';
}

function platformName(platform: string) {
  if (platform === 'tiktok') return 'TikTok';
  if (platform === 'instagram') return 'Instagram';
  if (platform === 'youtube') return 'YouTube';
  return 'Link';
}
