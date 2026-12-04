import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Photo, Stars, useTopInset } from '../../components/ui';
import { noOutline } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { MEAL_PHOTOS } from '../../lib/photos';
import { dayKey, money, param, recentDays } from '../../lib/format';
import { getRestaurant } from '../../data/restaurants';
import { useApp } from '../../store/AppContext';
import { colors, font, type as textType } from '../../theme';

export default function ReviewScreen() {
  const router = useRouter();
  const top = useTopInset();
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const id = param(raw);
  const restaurant = getRestaurant(id);
  const app = useApp();
  const existing = app.getEntry(id);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [spend, setSpend] = useState(existing?.spend ? String(existing.spend) : '');
  const [visitedAt, setVisitedAt] = useState(existing?.visitedAt ?? recentDays(1)[0]);
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? []);
  const [folderIds, setFolderIds] = useState<string[]>(existing?.folderIds ?? []);
  const [favourite, setFavourite] = useState(restaurant ? app.isFavourite(id) : false);
  const days = recentDays(12);
  const full = restaurant ? (app.favourites[restaurant.country] ?? []).length >= 6 && !app.isFavourite(id) : false;

  if (!restaurant) return null;

  function togglePhoto(uri: string) {
    setPhotos((current) => (current.includes(uri) ? current.filter((item) => item !== uri) : [...current, uri].slice(0, 4)));
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable onPress={() => router.back()}><Icon name="close" /></Pressable>
        <Text style={textType.kicker}>Journal</Text>
        <View style={{ width: 22 }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'center' }}>
        <Photo uri={restaurant.photos[0]} style={{ width: 64, height: 64, borderRadius: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: font.serif, fontSize: 24 }}>{restaurant.name}</Text>
          <Text style={textType.meta}>{restaurant.city}</Text>
        </View>
      </View>
      <Text style={[textType.heading, { marginTop: 22 }]}>How was it?</Text>
      <View style={{ marginTop: 10 }}>
        <Stars value={rating} size={28} onChange={setRating} />
      </View>
      <Text style={[textType.kicker, { marginTop: 22 }]}>Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 10 }}>
        {days.map((day) => {
          const active = dayKey(day) === dayKey(visitedAt);
          return (
            <Pressable key={day} onPress={() => setVisitedAt(day)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: active ? colors.ink : 'transparent', borderWidth: 1, borderColor: active ? colors.ink : colors.line }}>
              <Text style={{ color: active ? colors.ivory : colors.inkSoft }}>{new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Text style={textType.kicker}>From this meal</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {[...restaurant.photos, ...MEAL_PHOTOS].slice(0, 8).map((uri) => {
          const on = photos.includes(uri);
          return (
            <Pressable key={uri} onPress={() => togglePhoto(uri)}>
              <Photo uri={uri} style={{ width: 76, height: 76, borderRadius: 12, opacity: on || photos.length === 0 ? 1 : 0.55, borderWidth: on ? 2 : 0, borderColor: colors.ink }} />
            </Pressable>
          );
        })}
      </View>
      <Text style={[textType.kicker, { marginTop: 18 }]}>Amount spent</Text>
      <TextInput value={spend} onChangeText={setSpend} keyboardType="number-pad" placeholder={money(0, restaurant.country)} placeholderTextColor={colors.mute} style={[{ fontSize: 18, color: colors.ink, paddingVertical: 10 }, noOutline]} />
      <Text style={textType.kicker}>Notes</Text>
      <TextInput value={notes} onChangeText={setNotes} multiline placeholder="What do you want to remember?" placeholderTextColor={colors.mute} style={[{ minHeight: 90, fontSize: 16, color: colors.ink, textAlignVertical: 'top' }, noOutline]} />
      <Text style={[textType.kicker, { marginTop: 12 }]}>File under</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {app.folders.map((folder) => {
          const on = folderIds.includes(folder.id);
          return (
            <Pressable key={folder.id} onPress={() => setFolderIds((current) => (on ? current.filter((item) => item !== folder.id) : [...current, folder.id]))} style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? colors.ink : 'transparent', borderWidth: 1, borderColor: on ? colors.ink : colors.line }}>
              <Text style={{ color: on ? colors.ivory : colors.inkSoft }}>{folder.name}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable onPress={() => !full && setFavourite((value) => !value)} style={{ marginTop: 16 }}>
        <Text style={{ color: full ? colors.mute : colors.ink }}>{full ? `Your ${restaurant.country} six is full` : favourite ? 'In your six' : 'Add to your six'}</Text>
      </Pressable>
      <View style={{ marginTop: 20 }}>
        <Button
          label={existing?.status === 'visited' ? 'Update journal' : 'Save to journal'}
          onPress={() => {
            if (!rating) {
              app.showToast('Add a rating first');
              return;
            }
            const amount = spend.trim() ? Number(spend) : undefined;
            app.markVisited({
              restaurantId: id,
              rating,
              notes: notes.trim(),
              photos,
              spend: amount && !Number.isNaN(amount) ? amount : undefined,
              visitedAt,
              folderIds,
              favourite,
            });
            if (!favourite) app.removeFavourite(restaurant.country, id);
            router.back();
          }}
        />
      </View>
    </ScrollView>
  );
}
