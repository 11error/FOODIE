import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getRestaurant } from '../data/restaurants';
import { useApp } from '../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../theme';
import { priceLabel } from '../lib/format';
import { Icon } from './Icon';
import { Photo } from './ui';

function haptic() {
  Haptics.selectionAsync().catch(() => undefined);
}

export function SaveButton({ restaurantId, floating = false }: { restaurantId: string; floating?: boolean }) {
  const { getEntry, toggleSave } = useApp();
  const saved = Boolean(getEntry(restaurantId));
  return (
    <Pressable
      accessibilityLabel={saved ? 'Saved' : 'Save restaurant'}
      onPress={() => {
        haptic();
        toggleSave(restaurantId);
      }}
      style={({ pressed }) => [
        {
          width: 34,
          height: 34,
          borderRadius: 17,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: floating ? 'rgba(251,248,244,0.94)' : colors.paper,
          borderWidth: floating ? 0 : 1,
          borderColor: colors.line,
        },
        pressedStyle(pressed),
      ]}
    >
      <Icon name="bookmark" size={15} filled={saved} />
    </Pressable>
  );
}

export function RestaurantCard({ id }: { id: string }) {
  const router = useRouter();
  const restaurant = getRestaurant(id);
  if (!restaurant) return null;
  return (
    <Pressable onPress={() => router.push(`/restaurant/${id}`)} style={({ pressed }) => [{ width: 168 }, pressedStyle(pressed)]}>
      <View>
        <Photo uri={restaurant.photos[0]} style={{ width: 168, height: 214, borderRadius: 18, backgroundColor: colors.bgDeep }} />
        <View style={{ position: 'absolute', top: 10, right: 10 }}>
          <SaveButton restaurantId={id} floating />
        </View>
      </View>
      <Text style={[textType.name, { marginTop: 10 }]} numberOfLines={1}>
        {restaurant.name}
      </Text>
      <Text style={textType.meta} numberOfLines={1}>
        {restaurant.city} · {restaurant.cuisine}
      </Text>
      <Text style={[textType.meta, { marginTop: 2 }]}>
        {restaurant.rating.toFixed(1)} · {priceLabel(restaurant.price)}
      </Text>
    </Pressable>
  );
}

export function RestaurantRow({
  id,
  onPress,
  right,
  detail,
}: {
  id: string;
  onPress?: () => void;
  right?: ReactNode;
  detail?: string;
}) {
  const router = useRouter();
  const restaurant = getRestaurant(id);
  if (!restaurant) return null;
  return (
    <Pressable
      onPress={onPress ?? (() => router.push(`/restaurant/${id}`))}
      style={({ pressed }) => [{ flexDirection: 'row', gap: 12, paddingVertical: 12, alignItems: 'center' }, pressedStyle(pressed)]}
    >
      <Photo uri={restaurant.photos[0]} style={{ width: 74, height: 74, borderRadius: 14, backgroundColor: colors.bgDeep }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.serif, fontSize: 18, color: colors.ink }} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <Text style={textType.meta} numberOfLines={1}>
          {restaurant.neighbourhood}, {restaurant.city}
        </Text>
        <Text style={textType.meta} numberOfLines={1}>
          {detail || `${restaurant.cuisine} · ${priceLabel(restaurant.price)} · ${restaurant.rating.toFixed(1)}`}
        </Text>
      </View>
      {right}
    </Pressable>
  );
}
