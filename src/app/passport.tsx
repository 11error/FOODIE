import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WorldMap, type MapPin } from '../components/WorldMap';
import { RestaurantRow } from '../components/RestaurantCard';
import { ScreenHeader } from '../components/ui';
import { getCountry } from '../data/countries';
import { getPerson } from '../data/people';
import { getRestaurant } from '../data/restaurants';
import { param } from '../lib/format';
import { useApp } from '../store/AppContext';
import { colors, font, type as textType } from '../theme';

export default function PassportScreen() {
  const router = useRouter();
  const { user: raw } = useLocalSearchParams<{ user?: string }>();
  const userId = param(raw) || 'me';
  const app = useApp();
  const person = userId === 'me' ? null : getPerson(userId);
  const visits = userId === 'me'
    ? app.entries.filter((entry) => entry.status === 'visited').map((entry) => entry.restaurantId)
    : person?.visits.map((visit) => visit.restaurantId) ?? [];
  const countries = [...new Set(visits.map((id) => getRestaurant(id)?.country).filter(Boolean) as string[])];
  const [selected, setSelected] = useState(countries[0] ?? '');
  const pins: MapPin[] = countries.map((name) => {
    const place = getCountry(name);
    return { id: name, lat: place.lat, lng: place.lng, kind: 'been', label: name };
  });
  const restaurants = visits
    .map((id) => getRestaurant(id))
    .filter((restaurant) => restaurant && (!selected || restaurant.country === selected));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader kicker="Passport" title={userId === 'me' ? 'Your meals' : `${person?.name.split(' ')[0] ?? 'Their'} meals`} />
      <WorldMap
        height={260}
        focus={{ lat: 18, lng: 12, zoom: 1.15, token: 1 }}
        pins={pins}
        selectedId={selected}
        onPressPin={setSelected}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingVertical: 12 }}>
        {countries.map((name) => (
          <Pressable key={name} onPress={() => setSelected(name)}>
            <Text style={{ fontFamily: font.serif, fontSize: 16, color: selected === name ? colors.ink : colors.mute }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        {restaurants.map((restaurant) => restaurant ? <RestaurantRow key={restaurant.id} id={restaurant.id} onPress={() => router.push(`/restaurant/${restaurant.id}`)} /> : null)}
        {!restaurants.length ? <Text style={textType.body}>No meals recorded in this view.</Text> : null}
      </ScrollView>
    </View>
  );
}
