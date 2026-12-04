import { type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, ScreenHeader } from '../../components/ui';
import { PEOPLE } from '../../data/people';
import { param } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, font, type as textType } from '../../theme';

export default function FollowsScreen() {
  const { id: raw, mode: modeRaw } = useLocalSearchParams<{ id: string; mode?: string }>();
  const userId = param(raw);
  const mode = param(modeRaw) === 'following' ? 'following' : 'followers';
  const router = useRouter();
  const app = useApp();
  const isMe = userId === 'me';

  const people = PEOPLE.filter((person) => {
    if (mode === 'followers') {
      if (isMe) return person.followingIds.includes('me');
      return person.followingIds.includes(userId) || (person.id === 'me' && false);
    }
    if (isMe) return app.following.includes(person.id);
    const subject = PEOPLE.find((item) => item.id === userId);
    return subject?.followingIds.includes(person.id) || (subject?.followingIds.includes('me') && person.id === 'unused');
  });

  const followingMe = !isMe && mode === 'following' && PEOPLE.find((person) => person.id === userId)?.followingIds.includes('me');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={mode === 'followers' ? 'Followers' : 'Following'} kicker={isMe ? app.profile.name : PEOPLE.find((person) => person.id === userId)?.name} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Text style={[textType.meta, { marginBottom: 8 }]}>
          {mode === 'followers' ? 'A few people from this circle. The count on a profile includes a wider audience.' : 'People in this prototype.'}
        </Text>
        {followingMe ? <PersonRow id="me" name={app.profile.name} handle={app.profile.handle} avatar={app.profile.avatar} onPress={() => router.push('/profile')} trailing="You" /> : null}
        {people.map((person) => {
          const on = app.following.includes(person.id);
          return (
            <PersonRow
              key={person.id}
              id={person.id}
              name={person.name}
              handle={person.handle}
              avatar={person.avatar}
              onPress={() => router.push(`/user/${person.id}`)}
              trailing={
                <Pressable onPress={() => app.toggleFollow(person.id)}>
                  <Text style={{ color: colors.ink }}>{on ? 'Following' : 'Follow'}</Text>
                </Pressable>
              }
            />
          );
        })}
        {!people.length && !followingMe ? <Text style={[textType.body, { marginTop: 12 }]}>No one here yet.</Text> : null}
      </ScrollView>
    </View>
  );
}

function PersonRow({ name, handle, avatar, onPress, trailing }: { id: string; name: string; handle: string; avatar: string; onPress: () => void; trailing?: ReactNode }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Avatar uri={avatar} size={48} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.serif, fontSize: 18 }}>{name}</Text>
        <Text style={textType.meta}>@{handle}</Text>
      </View>
      {typeof trailing === 'string' ? <Text style={{ color: colors.mute }}>{trailing}</Text> : trailing}
    </Pressable>
  );
}
