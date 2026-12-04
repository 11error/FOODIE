import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Sheet } from '../../components/FilterSheet';
import { FilterSheet, uniqueCuisines, uniqueTypes } from '../../components/FilterSheet';
import { Icon } from '../../components/Icon';
import { WorldMap, type MapPin } from '../../components/WorldMap';
import { Chip, SearchField, Segmented, useTopInset } from '../../components/ui';
import { Photo } from '../../components/ui';
import { PREVIEW_CITIES, getCountry } from '../../data/countries';
import { RESTAURANTS, getRestaurant } from '../../data/restaurants';
import { applyFilters, emptyFilters } from '../../lib/food';
import { priceLabel } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../../theme';
import type { Filters } from '../../types';

export default function MapScreen() {
  const router = useRouter();
  const top = useTopInset();
  const { selectedCountry, setCountry, travel, setTravel, entries, getEntry, isFavourite } = useApp();
  const [mode, setMode] = useState<'mine' | 'discover'>('mine');
  const [countryOnly, setCountryOnly] = useState(true);
  const [status, setStatus] = useState<'all' | 'want' | 'visited' | 'favourite'>('all');
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [citiesOpen, setCitiesOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState(() => {
    const country = getCountry(selectedCountry);
    return { lat: country.lat, lng: country.lng, zoom: country.mapZoom, token: 1 };
  });

  useEffect(() => {
    if (mode === 'discover') {
      setFocus((current) => ({ lat: travel.lat, lng: travel.lng, zoom: 640, token: current.token + 1 }));
      return;
    }
    const country = getCountry(selectedCountry);
    setFocus((current) => ({ lat: country.lat, lng: country.lng, zoom: country.mapZoom, token: current.token + 1 }));
  }, [mode, selectedCountry, travel.lat, travel.lng]);

  const origin = mode === 'discover' ? travel : getCountry(selectedCountry).reference;
  const pool = useMemo(() => {
    const list = RESTAURANTS.filter((restaurant) => {
      if (query && !`${restaurant.name} ${restaurant.city} ${restaurant.cuisine}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (mode === 'discover') return true;
      const entry = entries.find((item) => item.restaurantId === restaurant.id);
      const favourite = isFavourite(restaurant.id);
      if (!entry && !favourite) return false;
      if (countryOnly && restaurant.country !== selectedCountry) return false;
      if (status === 'want' && entry?.status !== 'want') return false;
      if (status === 'visited' && entry?.status !== 'visited') return false;
      if (status === 'favourite' && !favourite) return false;
      return true;
    });
    return applyFilters(list, filters, origin);
  }, [countryOnly, entries, filters, isFavourite, mode, origin, query, selectedCountry, status]);

  const pins: MapPin[] = [
    ...pool.map((restaurant) => {
      const entry = getEntry(restaurant.id);
      const kind = mode === 'discover' ? 'discover' : isFavourite(restaurant.id) ? 'favourite' : entry?.status === 'visited' ? 'visited' : 'want';
      return { id: restaurant.id, lat: restaurant.lat, lng: restaurant.lng, kind, label: restaurant.name } as MapPin;
    }),
    { id: 'you', lat: travel.lat, lng: travel.lng, kind: 'you', label: travel.name },
  ];

  const selected = selectedId ? getRestaurant(selectedId) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: top + 8, paddingHorizontal: 16, gap: 10, paddingBottom: 10 }}>
        <Segmented
          value={mode}
          onChange={(value) => setMode(value as 'mine' | 'discover')}
          options={[
            { id: 'mine', label: 'My Restaurants' },
            { id: 'discover', label: 'Discover Nearby' },
          ]}
        />
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Pressable onPress={() => router.push('/country')} style={pill}>
            <Text style={{ color: colors.ink }}>{selectedCountry}</Text>
            <Icon name="chevron" size={14} />
          </Pressable>
          <Pressable onPress={() => setCitiesOpen(true)} style={pill}>
            <Text style={{ color: colors.inkSoft }}>Previewing {travel.name}</Text>
          </Pressable>
          <Pressable onPress={() => setSearching((value) => !value)} style={iconPill}>
            <Icon name="search" size={16} />
          </Pressable>
          <Pressable onPress={() => setFilterOpen(true)} style={iconPill}>
            <Icon name="sliders" size={16} />
          </Pressable>
        </View>
        {searching ? <SearchField value={query} onChangeText={setQuery} placeholder="Search the map" autoFocus /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <WorldMap focus={focus} pins={pins} selectedId={selectedId} cluster onPressPin={(id) => setSelectedId(id === 'you' ? null : id)} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ position: 'absolute', left: 0, right: 0, bottom: selected ? 108 : 12 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {mode === 'mine' ? (
            <>
              <Chip label={countryOnly ? selectedCountry : 'All countries'} active={countryOnly} onPress={() => setCountryOnly((value) => !value)} />
              {(['all', 'want', 'visited', 'favourite'] as const).map((item) => (
                <Chip key={item} label={item === 'all' ? 'All' : item === 'want' ? 'Want' : item === 'visited' ? 'Visited' : 'Favourites'} active={status === item} onPress={() => setStatus(item)} />
              ))}
            </>
          ) : (
            uniqueCuisines(pool).slice(0, 8).map((cuisine) => (
              <Chip key={cuisine} label={cuisine} active={filters.cuisine === cuisine} onPress={() => setFilters({ ...filters, cuisine: filters.cuisine === cuisine ? null : cuisine })} />
            ))
          )}
        </ScrollView>
        {selected ? (
          <Pressable onPress={() => router.push(`/restaurant/${selected.id}`)} style={({ pressed }) => [card, pressedStyle(pressed)]}>
            <Photo uri={selected.photos[0]} style={{ width: 64, height: 64, borderRadius: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: font.serif, fontSize: 18, color: colors.ink }} numberOfLines={1}>{selected.name}</Text>
              <Text style={textType.meta}>{selected.neighbourhood}, {selected.city}</Text>
              <Text style={textType.meta}>{selected.rating.toFixed(1)} · {priceLabel(selected.price)}</Text>
            </View>
            <Icon name="chevron" dir="right" size={16} />
          </Pressable>
        ) : null}
      </View>
      <FilterSheet
        visible={filterOpen}
        filters={filters}
        cuisines={uniqueCuisines(RESTAURANTS)}
        types={uniqueTypes(RESTAURANTS)}
        originLabel={mode === 'discover' ? travel.name : getCountry(selectedCountry).referenceCity}
        count={pool.length}
        onChange={setFilters}
        onClose={() => setFilterOpen(false)}
        onClear={() => setFilters(emptyFilters)}
      />
      <Sheet visible={citiesOpen} onClose={() => setCitiesOpen(false)}>
        <Text style={[textType.heading, { paddingHorizontal: 20 }]}>Preview a city</Text>
        <Text style={[textType.meta, { paddingHorizontal: 20, marginTop: 4, marginBottom: 8 }]}>Location is simulated, so you can travel without leaving the chair.</Text>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ paddingBottom: 24 }}>
          {PREVIEW_CITIES.map((city) => (
            <Pressable
              key={city.name}
              onPress={() => {
                setTravel(city);
                setCountry(city.country);
                setMode('discover');
                setCitiesOpen(false);
              }}
              style={{ paddingHorizontal: 20, paddingVertical: 14, borderTopWidth: 1, borderColor: colors.line }}
            >
              <Text style={{ fontSize: 16, color: colors.ink }}>{city.name}</Text>
              <Text style={textType.meta}>{city.country}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const pill = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line };
const iconPill = { width: 36, height: 36, borderRadius: 18, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line };
const card = { position: 'absolute' as const, left: 12, right: 12, bottom: 12, backgroundColor: colors.paper, borderRadius: 18, padding: 10, flexDirection: 'row' as const, gap: 12, alignItems: 'center' as const };
