import { useState } from 'react';
import { Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Sheet } from '../../components/FilterSheet';
import { RestaurantRow } from '../../components/RestaurantCard';
import { Icon } from '../../components/Icon';
import { Avatar, Button, ScreenHeader } from '../../components/ui';
import { PEOPLE } from '../../data/people';
import { RESTAURANTS, getRestaurant } from '../../data/restaurants';
import { matchesQuery } from '../../lib/food';
import { param } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, type as textType } from '../../theme';
import { SearchField } from '../../components/ui';

export default function CollectionScreen() {
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const id = param(raw);
  const router = useRouter();
  const app = useApp();
  const list = app.lists.find((item) => item.id === id);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  if (!list) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Collection" />
      </View>
    );
  }
  const editable = app.canEditList(list);
  const people = [list.ownerId, ...list.collaboratorIds].map((userId) => (userId === 'me' ? { id: 'me', name: app.profile.name, avatar: app.profile.avatar } : PEOPLE.find((person) => person.id === userId))).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        kicker="Collection"
        title={list.title}
        right={
          <Pressable
            onPress={() => {
              Share.share({ message: `${list.title}\n${list.description}\nhttps://mise.app/collection/${list.id}` }).catch(() => app.showToast('Sharing is ready when you send this list'));
            }}
          >
            <Icon name="share" size={18} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Text style={textType.body}>{list.description}</Text>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          {people.map((person, index) => person ? <Avatar key={person.id} uri={person.avatar} size={32} style={{ marginLeft: index ? -8 : 0, borderWidth: 2, borderColor: colors.bg }} /> : null)}
        </View>
        <Text style={[textType.meta, { marginTop: 8 }]}>{people.map((person) => person?.name.split(' ')[0]).filter(Boolean).join(', ')}</Text>
        {!editable ? (
          <View style={{ marginTop: 12 }}>
            <Button label="Join list" onPress={() => app.joinList(list.id)} />
          </View>
        ) : (
          <View style={{ marginTop: 12 }}>
            <Button label="Add a restaurant" variant="ghost" onPress={() => setAdding(true)} />
          </View>
        )}
        {list.entries.map((entry) => {
          const restaurant = getRestaurant(entry.restaurantId);
          if (!restaurant) return null;
          const author = entry.addedBy === 'me' ? 'you' : PEOPLE.find((person) => person.id === entry.addedBy)?.name.split(' ')[0];
          const visited = app.getEntry(entry.restaurantId)?.status === 'visited';
          return (
            <View key={entry.restaurantId} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
              <RestaurantRow id={entry.restaurantId} detail={`Added by ${author}${visited ? ' · Visited' : ''}`} />
              <View style={{ flexDirection: 'row', gap: 16, paddingBottom: 12 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Vote ${entry.votes.length}`} onPress={() => (editable ? app.toggleVote(list.id, entry.restaurantId) : app.showToast('Join the list to vote'))}>
                  <Text style={{ color: entry.votes.includes('me') ? colors.ink : colors.mute }}>Vote · {entry.votes.length}</Text>
                </Pressable>
                <Pressable onPress={() => router.push(`/review/${entry.restaurantId}`)}><Text style={{ color: colors.inkSoft }}>Mark visited</Text></Pressable>
                {editable ? <Pressable onPress={() => app.removeFromList(list.id, entry.restaurantId)}><Text style={{ color: colors.mute }}>Remove</Text></Pressable> : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
      <Sheet visible={adding} onClose={() => setAdding(false)}>
        <View style={{ paddingHorizontal: 20 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder="Add a restaurant" />
        </View>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
          {RESTAURANTS.filter((restaurant) => matchesQuery(restaurant, query)).slice(0, 12).map((restaurant) => (
            <RestaurantRow key={restaurant.id} id={restaurant.id} onPress={() => { app.addToList(list.id, restaurant.id); setAdding(false); }} />
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}
