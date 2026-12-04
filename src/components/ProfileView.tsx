import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { WorldMap, type MapPin } from './WorldMap';
import { Photo, Stars, useTopInset } from './ui';
import { BackButton } from './ui';
import { getCountry } from '../data/countries';
import { getPerson, PEOPLE } from '../data/people';
import { getRestaurant } from '../data/restaurants';
import { useApp } from '../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../theme';

export function ProfileView({ userId }: { userId: string }) {
  const router = useRouter();
  const top = useTopInset();
  const app = useApp();
  const isMe = userId === 'me';
  const person = isMe ? null : getPerson(userId);
  if (!isMe && !person) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 20, paddingTop: top }}>
        <BackButton />
        <Text style={[textType.title, { marginTop: 20 }]}>No such profile.</Text>
      </View>
    );
  }

  const name = isMe ? app.profile.name : person!.name;
  const handle = isMe ? app.profile.handle : person!.handle;
  const bio = isMe ? app.profile.bio : person!.bio;
  const avatar = isMe ? app.profile.avatar : person!.avatar;
  const city = isMe ? app.profile.city : person!.city;
  const country = isMe ? app.profile.country : person!.country;
  const followers = isMe
    ? app.profile.followerCount
    : person!.followerCount + (app.following.includes(person!.id) ? 1 : 0);
  const followingCount = isMe ? app.following.length : person!.followingCount;

  const visits = isMe
    ? app.entries
        .filter((entry) => entry.status === 'visited')
        .map((entry) => ({
          restaurantId: entry.restaurantId,
          rating: entry.rating ?? 0,
          note: entry.notes,
          visitedAt: entry.visitedAt ?? entry.savedAt,
          photos: entry.photos,
        }))
    : person!.visits;
  const savedCount = isMe ? app.entries.filter((entry) => entry.status === 'want').length : person!.want.length;
  const countries = [...new Set(visits.map((visit) => getRestaurant(visit.restaurantId)?.country).filter(Boolean) as string[])];
  const cities = [...new Set(visits.map((visit) => getRestaurant(visit.restaurantId)?.city).filter(Boolean) as string[])];
  const ratings = visits.map((visit) => visit.rating).filter((rating) => rating > 0);
  const average = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : 0;
  const favourites = isMe ? app.favourites : person!.favourites;
  const favouriteCount = Object.values(favourites).reduce((sum, ids) => sum + ids.length, 0);
  const lists = app.lists.filter((list) => (isMe ? list.ownerId === 'me' || list.collaboratorIds.includes('me') : list.ownerId === userId));
  const orderedVisits = [...visits].sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1));
  const pins: MapPin[] = countries.map((name) => {
    const place = getCountry(name);
    return { id: name, lat: place.lat, lng: place.lng, kind: 'been', label: name };
  });
  const followed = isMe ? false : app.following.includes(userId);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ paddingTop: top + 8, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between' }}>
        {isMe ? <Text style={{ fontFamily: font.serifIt, fontSize: 32 }}>Mise</Text> : <BackButton />}
        {isMe ? (
          <Pressable onPress={() => router.push('/edit-profile')} style={({ pressed }) => [pressedStyle(pressed)]}>
            <Text style={{ color: colors.inkSoft, paddingTop: 8 }}>Edit profile</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={followed ? 'Following' : 'Follow'}
            onPress={() => app.toggleFollow(userId)}
            style={{ backgroundColor: followed ? 'transparent' : colors.ink, borderWidth: 1, borderColor: colors.ink, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 }}
          >
            <Text style={{ color: followed ? colors.ink : colors.ivory }}>{followed ? 'Following' : 'Follow'}</Text>
          </Pressable>
        )}
      </View>

      <View style={{ paddingHorizontal: 20, paddingTop: 18, alignItems: 'flex-start' }}>
        <Photo uri={avatar} style={{ width: 84, height: 84, borderRadius: 42 }} />
        <Text style={[textType.title, { marginTop: 14 }]}>{name}</Text>
        <Text style={textType.meta}>@{handle}</Text>
        <Text style={[textType.body, { marginTop: 8 }]}>{bio}</Text>
        <Text style={[textType.meta, { marginTop: 4 }]}>{city}, {country}</Text>
        <View style={{ flexDirection: 'row', gap: 16, marginTop: 12 }}>
          <Pressable onPress={() => router.push(`/follows/${userId}?mode=followers`)}>
            <Text style={{ color: colors.ink }}><Text style={{ fontFamily: font.serif }}>{followers}</Text> followers</Text>
          </Pressable>
          <Pressable onPress={() => router.push(`/follows/${userId}?mode=following`)}>
            <Text style={{ color: colors.ink }}><Text style={{ fontFamily: font.serif }}>{followingCount}</Text> following</Text>
          </Pressable>
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, marginTop: 20, gap: 16 }}>
        <Stat n={visits.length} label="Visited" />
        <Stat n={countries.length} label="Countries" />
        <Stat n={cities.length} label="Cities" />
        <Stat n={savedCount} label="Saved" />
        <Stat n={favouriteCount} label="Favourites" />
        <Stat n={average ? average.toFixed(1) : '–'} label="Avg rating" />
      </View>

      <View style={{ marginTop: 26 }}>
        <View style={{ paddingHorizontal: 20, marginBottom: 10 }}>
          <Text style={textType.kicker}>Food passport</Text>
          <Text style={textType.heading}>Where the meals were</Text>
        </View>
        <Pressable onPress={() => router.push(`/passport?user=${userId}`)}>
          <WorldMap
            height={210}
            focus={{ lat: 20, lng: 10, zoom: 1.15, token: countries.length }}
            pins={pins}
          />
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
        <Text style={textType.kicker}>Favourite restaurants</Text>
        <Text style={textType.heading}>Top tables</Text>
        {Object.entries(favourites).filter(([, ids]) => ids.length).map(([place, ids]) => (
          <View key={place} style={{ marginTop: 16 }}>
            <Text style={{ color: colors.inkSoft, marginBottom: 4 }}>{place}</Text>
            {ids.map((restaurantId, index) => {
              const restaurant = getRestaurant(restaurantId);
              if (!restaurant) return null;
              return (
                <Pressable key={restaurantId} onPress={() => router.push(`/restaurant/${restaurantId}`)} style={({ pressed }) => [{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 8 }, pressedStyle(pressed)]}>
                  <Text style={{ width: 24, fontFamily: font.serif, color: colors.mute }}>{String(index + 1).padStart(2, '0')}</Text>
                  <Photo uri={restaurant.photos[0]} style={{ width: 48, height: 48, borderRadius: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.serif, fontSize: 16 }}>{restaurant.name}</Text>
                    <Text style={textType.meta}>{restaurant.city}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        {isMe && !favouriteCount ? <Text style={[textType.body, { marginTop: 8 }]}>Your six starts in My Food, after a visit.</Text> : null}
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
        <Text style={textType.kicker}>Restaurant activity</Text>
        <Text style={textType.heading}>Recent meals</Text>
        {orderedVisits.slice(0, 4).map((visit) => {
          const restaurant = getRestaurant(visit.restaurantId);
          if (!restaurant) return null;
          return (
            <Pressable key={`${visit.restaurantId}-${visit.visitedAt}`} onPress={() => router.push(`/restaurant/${visit.restaurantId}`)} style={{ marginTop: 14 }}>
              <Photo uri={visit.photos[0] ?? restaurant.photos[0]} style={{ width: '100%', height: 180, borderRadius: 16 }} />
              <Text style={[textType.meta, { marginTop: 8 }]}>{new Date(visit.visitedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
              <Text style={{ fontFamily: font.serif, fontSize: 22 }}>{restaurant.name}</Text>
              <Stars value={visit.rating} size={12} />
            </Pressable>
          );
        })}
      </View>

      {lists.length ? (
        <View style={{ marginTop: 26 }}>
          <Text style={[textType.heading, { paddingHorizontal: 20 }]}>Collections</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 12 }}>
            {lists.map((list) => (
              <Pressable key={list.id} onPress={() => router.push(`/collection/${list.id}`)} style={{ width: 180 }}>
                <Photo uri={getRestaurant(list.entries[0]?.restaurantId)?.photos[0] ?? 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80'} style={{ width: 180, height: 120, borderRadius: 16 }} />
                <Text style={{ fontFamily: font.serif, fontSize: 16, marginTop: 8 }} numberOfLines={2}>{list.title}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </ScrollView>
  );
}

function Stat({ n, label }: { n: number | string; label: string }) {
  return (
    <View style={{ width: '30%' }}>
      <Text style={{ fontFamily: font.serif, fontSize: 26, color: colors.ink }}>{n}</Text>
      <Text style={textType.meta}>{label}</Text>
    </View>
  );
}
