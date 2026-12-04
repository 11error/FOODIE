import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { WorldMap, type MapPin } from '../components/WorldMap';
import { Icon } from '../components/Icon';
import { Button, SearchField, useTopInset } from '../components/ui';
import { COUNTRIES } from '../data/countries';
import { RESTAURANTS } from '../data/restaurants';
import { useApp } from '../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../theme';

export default function CountryScreen() {
  const router = useRouter();
  const top = useTopInset();
  const { selectedCountry, setCountry } = useApp();
  const [query, setQuery] = useState('');
  const [token, setToken] = useState(1);
  const [zoom, setZoom] = useState(1.2);
  const [center, setCenter] = useState({ lat: 20, lng: 12 });

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const restaurant of RESTAURANTS) map.set(restaurant.country, (map.get(restaurant.country) ?? 0) + 1);
    return map;
  }, []);

  const list = COUNTRIES.filter((country) => {
    const hay = `${country.name} ${country.referenceCity}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  }).sort((a, b) => (counts.get(b.name) ?? 0) - (counts.get(a.name) ?? 0) || a.name.localeCompare(b.name));

  const pins: MapPin[] = COUNTRIES.map((country) => ({
    id: country.name,
    lat: country.lat,
    lng: country.lng,
    kind: 'country',
    label: country.name,
  }));

  function focusCountry(name: string, close: boolean) {
    const country = COUNTRIES.find((item) => item.name === name);
    if (!country) return;
    setCountry(name);
    setCenter({ lat: country.lat, lng: country.lng });
    setZoom(Math.min(Math.max(country.mapZoom, 2.4), 8));
    setToken((value) => value + 1);
    if (close) router.back();
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={textType.kicker}>Explore</Text>
          <Text style={textType.heading}>Where to</Text>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Icon name="close" />
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search countries" />
      </View>
      <View style={{ marginTop: 12 }}>
        <WorldMap
          height={280}
          focus={{ lat: center.lat, lng: center.lng, zoom, token }}
          pins={pins}
          selectedId={selectedCountry}
          onPressPin={(id) => focusCountry(id, false)}
        />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {list.map((country) => {
          const count = counts.get(country.name) ?? 0;
          const selected = country.name === selectedCountry;
          return (
            <Pressable key={country.code} accessibilityRole="button" accessibilityLabel={country.name} onPress={() => focusCountry(country.name, true)} style={({ pressed }) => [{ paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center' }, pressedStyle(pressed)]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.serif, fontSize: 20, color: colors.ink }}>{country.name}</Text>
                <Text style={textType.meta}>{count ? `${count} restaurants · ${country.referenceCity}` : `No tables yet · ${country.referenceCity}`}</Text>
              </View>
              {selected ? <Icon name="check" size={18} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ position: 'absolute', left: 20, right: 20, bottom: 24 }}>
        <Button label={`Explore ${selectedCountry}`} onPress={() => router.back()} />
      </View>
    </View>
  );
}
