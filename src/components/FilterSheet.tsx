import { type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Filters, Price, Restaurant, RestaurantType } from '../types';
import { colors, font, type as textType } from '../theme';
import { Chip } from './ui';

const PRICES: Price[] = [1, 2, 3, 4];
const RATINGS = [4, 4.5];
const DISTANCES = [
  { label: 'Any distance', value: null },
  { label: 'Under 5 km', value: 5 },
  { label: 'Under 20 km', value: 20 },
  { label: 'Under 100 km', value: 100 },
];

export function FilterSheet({
  visible,
  filters,
  cuisines,
  types,
  originLabel,
  count,
  onChange,
  onClose,
  onClear,
}: {
  visible: boolean;
  filters: Filters;
  cuisines: string[];
  types: RestaurantType[];
  originLabel: string;
  count: number;
  onChange: (filters: Filters) => void;
  onClose: () => void;
  onClear: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={textType.heading}>Filters</Text>
        <Pressable onPress={onClear}>
          <Text style={{ color: colors.inkSoft }}>Clear</Text>
        </Pressable>
      </View>
      <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ padding: 20, gap: 18 }}>
        <Group title="Cuisine">
          <Chip label="Any" active={!filters.cuisine} onPress={() => onChange({ ...filters, cuisine: null })} />
          {cuisines.map((cuisine) => (
            <Chip key={cuisine} label={cuisine} active={filters.cuisine === cuisine} onPress={() => onChange({ ...filters, cuisine })} />
          ))}
        </Group>
        <Group title="Price">
          <Chip label="Any" active={!filters.priceMax} onPress={() => onChange({ ...filters, priceMax: null })} />
          {PRICES.map((price) => (
            <Chip key={price} label={'Up to ' + '$'.repeat(price)} active={filters.priceMax === price} onPress={() => onChange({ ...filters, priceMax: price })} />
          ))}
        </Group>
        <Group title="Google rating">
          <Chip label="Any" active={!filters.ratingMin} onPress={() => onChange({ ...filters, ratingMin: null })} />
          {RATINGS.map((rating) => (
            <Chip key={rating} label={`${rating}+`} active={filters.ratingMin === rating} onPress={() => onChange({ ...filters, ratingMin: rating })} />
          ))}
        </Group>
        <Group title="Type">
          <Chip label="Any" active={!filters.type} onPress={() => onChange({ ...filters, type: null })} />
          {types.map((type) => (
            <Chip key={type} label={type} active={filters.type === type} onPress={() => onChange({ ...filters, type })} />
          ))}
        </Group>
        <Group title={`Distance from ${originLabel}`}>
          {DISTANCES.map((item) => (
            <Chip
              key={item.label}
              label={item.label}
              active={filters.maxDistanceKm === item.value}
              onPress={() => onChange({ ...filters, maxDistanceKm: item.value })}
            />
          ))}
        </Group>
        <Group title="Hours">
          <Chip label="Any time" active={!filters.openNow} onPress={() => onChange({ ...filters, openNow: false })} />
          <Chip label="Open now" active={filters.openNow} onPress={() => onChange({ ...filters, openNow: true })} />
        </Group>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 12) }}>
        <Pressable onPress={onClose} style={{ backgroundColor: colors.ink, borderRadius: 999, paddingVertical: 14, alignItems: 'center' }}>
          <Text style={{ color: colors.ivory, fontFamily: font.serif }}>Show {count} places</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={textType.kicker}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={{
            backgroundColor: colors.paper,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingTop: 10,
            maxHeight: '88%',
            width: '100%',
            maxWidth: 480,
            alignSelf: 'center',
          }}
        >
          <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.lineStrong, marginBottom: 12 }} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function uniqueCuisines(restaurants: Restaurant[]) {
  return [...new Set(restaurants.map((restaurant) => restaurant.cuisine))].sort();
}

export function uniqueTypes(restaurants: Restaurant[]) {
  return [...new Set(restaurants.map((restaurant) => restaurant.type))];
}
