import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FolderEditor, ListEditor, NoteEditor } from '../../components/editors';
import { Sheet } from '../../components/FilterSheet';
import { Icon } from '../../components/Icon';
import { BackButton, Button, Photo, Stars, useTopInset } from '../../components/ui';
import { noOutline } from '../../components/ui';
import { PEOPLE, getPerson } from '../../data/people';
import { getRestaurant } from '../../data/restaurants';
import { compact, formatDate, isOpen, loveLine, money, param, peoplePhrase, priceLabel } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, font, type as textType } from '../../theme';
import type { Platform as SourcePlatform } from '../../types';

export default function RestaurantScreen() {
  const router = useRouter();
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const id = param(raw);
  const top = useTopInset();
  const app = useApp();
  const restaurant = getRestaurant(id);
  const [photo, setPhoto] = useState(0);
  const [foldersOpen, setFoldersOpen] = useState(false);
  const [listsOpen, setListsOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [clipOpen, setClipOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [commentFor, setCommentFor] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [clip, setClip] = useState('');
  const [showAll, setShowAll] = useState(false);

  if (!restaurant) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 24, paddingTop: top + 12 }}>
        <BackButton />
        <Text style={[textType.title, { marginTop: 24 }]}>This table is missing.</Text>
      </View>
    );
  }

  const entry = app.getEntry(restaurant.id);
  const favourite = app.isFavourite(restaurant.id);
  const followed = PEOPLE.filter((person) => app.following.includes(person.id));
  const loved = followed.filter((person) => interacts(person.id, restaurant.id, person));
  const friendVisits = followed.filter((person) => person.visits.some((visit) => visit.restaurantId === restaurant.id));
  const friendFavs = followed.filter((person) => Object.values(person.favourites).some((ids) => ids.includes(restaurant.id)));
  const reviews = app.reviews.filter((review) => review.restaurantId === restaurant.id);
  const visibleReviews = showAll ? reviews : reviews.slice(0, 3);
  const open = isOpen(restaurant);
  const saves = restaurant.baseSaves + (entry ? 1 : 0);
  const visits = restaurant.baseVisits + (entry?.status === 'visited' ? 1 : 0);
  const favs = restaurant.baseFavourites + (favourite ? 1 : 0);

  function onFavourite() {
    const result = app.setFavourite(restaurant!.country, restaurant!.id);
    if (result === 'need-visit') {
      app.showToast('Favourites are chosen from places you have visited', {
        label: 'Add visit',
        onPress: () => router.push(`/review/${restaurant!.id}`),
      });
    }
    if (result === 'full') setReplaceOpen(true);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={{ height: 420 }}>
          <Photo uri={restaurant.photos[photo] ?? restaurant.photos[0]} style={{ width: '100%', height: 420 }} />
          <LinearGradient colors={['rgba(20,16,12,0.28)', 'rgba(20,16,12,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120 }} />
          <View style={{ position: 'absolute', top: top + 8, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
            <BackButton light />
            <Pressable onPress={() => app.toggleSave(restaurant.id)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(251,248,244,0.94)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="bookmark" size={16} filled={Boolean(entry)} />
            </Pressable>
          </View>
        </View>
        {restaurant.photos.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}>
            {restaurant.photos.map((uri, index) => (
              <Pressable key={uri} onPress={() => setPhoto(index)}>
                <Photo uri={uri} style={{ width: 72, height: 72, borderRadius: 12, borderWidth: photo === index ? 1.5 : 0, borderColor: colors.ink }} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={{ paddingHorizontal: 20, paddingTop: 18 }}>
          <Text style={textType.kicker}>{restaurant.city}, {restaurant.country}</Text>
          <Text style={[textType.title, { marginTop: 4 }]}>{restaurant.name}</Text>
          <Text style={[textType.meta, { marginTop: 6 }]}>
            {restaurant.cuisine} · {priceLabel(restaurant.price)} · Google {restaurant.rating.toFixed(1)}
          </Text>
          <Text style={{ marginTop: 6, color: open ? colors.oxblood : colors.mute }}>{open ? 'Open now' : 'Closed now'}</Text>
          <Text style={[textType.body, { marginTop: 14 }]}>{restaurant.description}</Text>
        </View>

        <View style={{ flexDirection: 'row', marginTop: 18, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line }}>
          <Action icon="map" label="Directions" onPress={() => openMaps(restaurant.lat, restaurant.lng, restaurant.name)} />
          <Action icon="bookmark" label={entry?.status === 'visited' ? 'Saved' : entry ? 'Saved' : 'Save'} onPress={() => app.toggleSave(restaurant.id)} />
          <Action icon="check" label={entry?.status === 'visited' ? 'Edit visit' : 'Visited'} onPress={() => router.push(`/review/${restaurant.id}`)} />
          <Action icon="star" label={favourite ? 'Favourite' : 'Favourite'} onPress={onFavourite} />
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          {entry?.sourceUrl ? (
            <InfoRow label={`${platformLabel(entry.sourcePlatform)} clip`} value="View original" onPress={() => Linking.openURL(entry.sourceUrl!)} />
          ) : (
            <InfoRow label="Original clip" value="Attach a link" onPress={() => setClipOpen(true)} />
          )}
          <InfoRow label="Book" value={restaurant.website ? 'Open site' : 'No booking link'} onPress={() => (restaurant.website ? Linking.openURL(restaurant.website) : app.showToast('No booking link for this place yet'))} />
          <InfoRow label="Instagram" value={restaurant.instagram ? `@${restaurant.instagram}` : 'Not listed'} onPress={() => restaurant.instagram && Linking.openURL(`https://instagram.com/${restaurant.instagram}`)} />
          <InfoRow label="Collection" value="Add" onPress={() => setListsOpen(true)} />
          <InfoRow label="Folder" value={entry?.status === 'visited' ? 'File it' : 'After a visit'} onPress={() => (entry?.status === 'visited' ? setFoldersOpen(true) : app.showToast('Mark it visited before filing it'))} />
          {entry ? <InfoRow label="Your note" value={entry.notes || 'Write one'} onPress={() => setNoteOpen(true)} /> : null}
        </View>

        {loved.length ? (
          <Pressable onPress={() => router.push(`/user/${loved[0].id}`)} style={{ paddingHorizontal: 20, paddingTop: 22 }}>
            <Text style={textType.kicker}>Your friends love this place</Text>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              {loved.slice(0, 5).map((person, index) => (
                <Photo key={person.id} uri={person.avatar} style={{ width: 36, height: 36, borderRadius: 18, marginLeft: index ? -8 : 0, borderWidth: 2, borderColor: colors.bg }} />
              ))}
            </View>
            <Text style={[textType.body, { marginTop: 8 }]}>{loveLine(loved.map((person) => person.name.split(' ')[0]))}</Text>
          </Pressable>
        ) : null}

        <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 22, gap: 18 }}>
          <Stat value={compact(saves)} label="Saves" />
          <Stat value={compact(visits)} label="Visits" />
          <Stat value={compact(favs)} label="Favourites" />
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 4 }}>
          {friendFavs.length ? <Text style={textType.body}>{peoplePhrase(friendFavs.length, 'favourited')}</Text> : null}
          {friendVisits.length ? <Text style={textType.body}>{peoplePhrase(friendVisits.length, 'visited')}</Text> : null}
        </View>

        <View style={{ paddingTop: 22 }}>
          <Text style={[textType.kicker, { paddingHorizontal: 20 }]}>Popular dishes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 12 }}>
            {restaurant.dishes.map((dish) => (
              <View key={dish.name} style={{ width: 140 }}>
                <Photo uri={dish.photo} style={{ width: 140, height: 100, borderRadius: 14 }} />
                <Text style={{ marginTop: 6, color: colors.ink }}>{dish.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 22 }}>
          <Text style={textType.kicker}>The details</Text>
          <Text style={[textType.body, { marginTop: 8 }]}>{restaurant.address}</Text>
          <Text style={textType.meta}>{restaurant.hoursLabel}</Text>
          <Pressable onPress={() => setPhoneOpen(true)} style={{ marginTop: 8 }}><Text style={{ color: colors.ink }}>{restaurant.phone}</Text></Pressable>
          {restaurant.website ? <Pressable onPress={() => Linking.openURL(restaurant.website)} style={{ marginTop: 6 }}><Text style={{ color: colors.ink }}>{restaurant.website.replace(/^https?:\/\//, '')}</Text></Pressable> : null}
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
          <Text style={textType.heading}>Notes from the room</Text>
          {visibleReviews.map((review) => {
            const person = review.userId === 'me' ? null : getPerson(review.userId);
            const name = review.userId === 'me' ? app.profile.name : person?.name ?? 'Guest';
            const avatar = review.userId === 'me' ? app.profile.avatar : person?.avatar ?? '';
            return (
              <View key={review.id} style={{ paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line }}>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  {avatar ? <Photo uri={avatar} style={{ width: 36, height: 36, borderRadius: 18 }} /> : null}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.ink }}>{name}</Text>
                    <Text style={textType.meta}>{formatDate(review.visitedAt)}{review.spend ? ` · ${money(review.spend, restaurant.country)}` : ''}</Text>
                  </View>
                  <Stars value={review.rating} size={12} />
                </View>
                {review.text ? <Text style={[textType.body, { marginTop: 8 }]}>{review.text}</Text> : null}
                {review.photos[0] ? <Photo uri={review.photos[0]} style={{ width: '100%', height: 160, borderRadius: 14, marginTop: 10 }} /> : null}
                <View style={{ flexDirection: 'row', gap: 16, marginTop: 10 }}>
                  <Pressable onPress={() => app.toggleLike(review.id)}><Text style={{ color: colors.inkSoft }}>{review.likes.includes('me') ? 'Liked' : 'Like'} · {review.likes.length}</Text></Pressable>
                  <Pressable onPress={() => setCommentFor(commentFor === review.id ? null : review.id)}><Text style={{ color: colors.inkSoft }}>Comment</Text></Pressable>
                </View>
                {review.comments.map((item) => (
                  <Text key={item.id} style={[textType.meta, { marginTop: 6 }]}>
                    <Text style={{ color: colors.ink }}>{item.userId === 'me' ? app.profile.name.split(' ')[0] : getPerson(item.userId)?.name.split(' ')[0]} </Text>
                    {item.text}
                  </Text>
                ))}
                {commentFor === review.id ? (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
                    <TextInput value={comment} onChangeText={setComment} placeholder="Add a comment" placeholderTextColor={colors.mute} style={[{ flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 8 }, noOutline]} />
                    <Pressable onPress={() => { app.addComment(review.id, comment); setComment(''); setCommentFor(null); }}><Text>Post</Text></Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
          {reviews.length > 3 ? (
            <Pressable onPress={() => setShowAll((value) => !value)} style={{ paddingTop: 12 }}>
              <Text style={{ color: colors.inkSoft }}>{showAll ? 'Show fewer' : 'Show all notes'}</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      <FolderEditor restaurantId={restaurant.id} visible={foldersOpen} onClose={() => setFoldersOpen(false)} />
      <ListEditor restaurantId={restaurant.id} visible={listsOpen} onClose={() => setListsOpen(false)} />
      <NoteEditor restaurantId={restaurant.id} visible={noteOpen} onClose={() => setNoteOpen(false)} />
      <Sheet visible={clipOpen} onClose={() => setClipOpen(false)}>
        <View style={{ padding: 20, gap: 12 }}>
          <Text style={textType.heading}>Attach a clip</Text>
          <Text style={textType.meta}>Paste the share link. It stays on this device.</Text>
          <TextInput value={clip} onChangeText={setClip} autoCapitalize="none" placeholder="https://" placeholderTextColor={colors.mute} style={[{ fontSize: 16, color: colors.ink }, noOutline]} />
          <Button label="Attach" onPress={() => { app.attachSource(restaurant.id, clip.trim(), guessPlatform(clip)); setClipOpen(false); setClip(''); }} />
        </View>
      </Sheet>
      <Sheet visible={phoneOpen} onClose={() => setPhoneOpen(false)}>
        <View style={{ padding: 20, gap: 10 }}>
          <Text style={textType.heading}>{restaurant.phone}</Text>
          <Text style={textType.body}>Calling is simulated in this prototype, so a real restaurant is never rung.</Text>
          <Button label="Close" variant="ghost" onPress={() => setPhoneOpen(false)} />
        </View>
      </Sheet>
      <Sheet visible={replaceOpen} onClose={() => setReplaceOpen(false)}>
        <View style={{ padding: 20 }}>
          <Text style={textType.heading}>Your {restaurant.country} six is full</Text>
          <Text style={[textType.meta, { marginVertical: 8 }]}>Choose one to replace.</Text>
          {(app.favourites[restaurant.country] ?? []).map((favId) => (
            <Pressable key={favId} onPress={() => { app.replaceFavourite(restaurant.country, restaurant.id, favId); setReplaceOpen(false); }} style={{ paddingVertical: 12 }}>
              <Text style={{ fontSize: 16 }}>{getRestaurant(favId)?.name}</Text>
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

function Action({ icon, label, onPress }: { icon: 'map' | 'bookmark' | 'check' | 'star'; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4 }}>
      <Icon name={icon} size={18} />
      <Text style={{ fontSize: 11, color: colors.inkSoft }}>{label}</Text>
    </Pressable>
  );
}

function InfoRow({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}. ${value}`} onPress={onPress} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderColor: colors.line }}>
      <Text style={{ color: colors.ink }}>{label}</Text>
      <Text style={{ color: colors.mute }}>{value}</Text>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View>
      <Text style={{ fontFamily: font.serif, fontSize: 28, color: colors.ink }}>{value}</Text>
      <Text style={textType.meta}>{label}</Text>
    </View>
  );
}

function interacts(personId: string, restaurantId: string, person: (typeof PEOPLE)[number]) {
  return (
    person.want.some((item) => item.restaurantId === restaurantId) ||
    person.visits.some((item) => item.restaurantId === restaurantId) ||
    Object.values(person.favourites).some((ids) => ids.includes(restaurantId)) ||
    personId === 'never'
  );
}

function platformLabel(platform?: SourcePlatform) {
  if (platform === 'tiktok') return 'TikTok';
  if (platform === 'instagram') return 'Instagram';
  if (platform === 'youtube') return 'YouTube';
  return 'Saved';
}

function guessPlatform(url: string): SourcePlatform {
  const value = url.toLowerCase();
  if (value.includes('tiktok')) return 'tiktok';
  if (value.includes('instagram')) return 'instagram';
  if (value.includes('youtube') || value.includes('youtu.be')) return 'youtube';
  return 'web';
}

function openMaps(lat: number, lng: number, name: string) {
  const url = Platform.OS === 'ios'
    ? `http://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(name)}`
    : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  Linking.openURL(url);
}
