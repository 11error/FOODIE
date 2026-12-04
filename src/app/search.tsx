import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FilterSheet, uniqueCuisines, uniqueTypes } from '../components/FilterSheet';
import { RestaurantRow } from '../components/RestaurantCard';
import { Icon } from '../components/Icon';
import { BackButton, Chip, SearchField, useTopInset } from '../components/ui';
import { getCountry } from '../data/countries';
import { RESTAURANTS } from '../data/restaurants';
import { applyFilters, categoryRestaurants, CATEGORY_TITLES, distanceOrigin, emptyFilters, matchesQuery } from '../lib/food';
import { countFilters } from '../lib/food';
import { param } from '../lib/format';
import { useApp } from '../store/AppContext';
import { colors, type as textType } from '../theme';
import type { Filters } from '../types';

export default function SearchScreen() {
  const router = useRouter();
  const top = useTopInset();
  const params = useLocalSearchParams<{ q?: string; category?: string; country?: string; pick?: string }>();
  const app = useApp();
  const [query, setQuery] = useState(param(params.q));
  const [category, setCategory] = useState(param(params.category));
  const [limitCountry, setLimitCountry] = useState(param(params.country) ? true : true);
  const countryName = param(params.country) || app.selectedCountry;
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [open, setOpen] = useState(false);
  const pick = param(params.pick);

  const origin = distanceOrigin(limitCountry ? countryName : null) ?? { lat: app.travel.lat, lng: app.travel.lng, label: app.travel.name };
  const base = useMemo(() => {
    const scoped = category ? categoryRestaurants(category, limitCountry ? countryName : null, app.following) : limitCountry ? RESTAURANTS.filter((restaurant) => restaurant.country === countryName) : RESTAURANTS;
    return applyFilters(scoped.filter((restaurant) => matchesQuery(restaurant, query)), filters, origin);
  }, [app.following, category, countryName, filters, limitCountry, origin, query]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: top + 8, paddingHorizontal: 16, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <BackButton />
        <View style={{ flex: 1 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder="Restaurants, cities, cuisines" autoFocus={!category} />
        </View>
        <Pressable onPress={() => setOpen(true)} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper }}>
          <Icon name="sliders" size={16} />
          {countFilters(filters) ? <Text style={{ fontSize: 10 }}>{countFilters(filters)}</Text> : null}
        </Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 14 }}>
          <Chip label={limitCountry ? countryName : 'Everywhere'} active={limitCountry} onPress={() => setLimitCountry((value) => !value)} />
          {category ? <Chip label={CATEGORY_TITLES[category] ?? category} active onPress={() => setCategory('')} /> : null}
          <Chip label={filters.openNow ? 'Open now' : 'Any time'} active={filters.openNow} onPress={() => setFilters({ ...filters, openNow: !filters.openNow })} />
        </ScrollView>
        <Text style={[textType.meta, { paddingHorizontal: 20, paddingTop: 14 }]}>{base.length} places{limitCountry ? ` in ${countryName}` : ''}</Text>
        <View style={{ paddingHorizontal: 20 }}>
          {base.map((restaurant) => (
            <RestaurantRow
              key={restaurant.id}
              id={restaurant.id}
              onPress={() => {
                if (pick === 'favourite') {
                  const result = app.setFavourite(restaurant.country, restaurant.id);
                  if (result === 'need-visit') app.showToast('Visit it before it can join your six');
                  if (result === 'added' || result === 'removed') router.back();
                  return;
                }
                router.push(`/restaurant/${restaurant.id}`);
              }}
            />
          ))}
          {!base.length ? <Text style={[textType.body, { marginTop: 24 }]}>Nothing under that name. Try a city, a cuisine, or a dish.</Text> : null}
        </View>
      </ScrollView>
      <FilterSheet
        visible={open}
        filters={filters}
        cuisines={uniqueCuisines(limitCountry ? RESTAURANTS.filter((restaurant) => restaurant.country === countryName) : RESTAURANTS)}
        types={uniqueTypes(RESTAURANTS)}
        originLabel={origin.label ?? getCountry(countryName).referenceCity}
        count={base.length}
        onChange={setFilters}
        onClose={() => setOpen(false)}
        onClear={() => setFilters(emptyFilters)}
      />
    </View>
  );
}
