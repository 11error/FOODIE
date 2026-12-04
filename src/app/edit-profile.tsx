import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Photo, useTopInset } from '../components/ui';
import { noOutline } from '../components/ui';
import { Icon } from '../components/Icon';
import { AVATAR_CHOICES } from '../lib/photos';
import { useApp } from '../store/AppContext';
import { colors, type as textType } from '../theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const top = useTopInset();
  const { profile, updateProfile, showToast } = useApp();
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [city, setCity] = useState(profile.city);
  const [avatar, setAvatar] = useState(profile.avatar);
  const choices = [profile.avatar, ...AVATAR_CHOICES.filter((uri) => uri !== profile.avatar)];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()}><Icon name="close" /></Pressable>
        <Text style={textType.kicker}>Edit profile</Text>
        <View style={{ width: 22 }} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 18 }}>
        {choices.map((uri) => (
          <Pressable key={uri} onPress={() => setAvatar(uri)}>
            <Photo uri={uri} style={{ width: 72, height: 72, borderRadius: 36, borderWidth: avatar === uri ? 2 : 0, borderColor: colors.ink }} />
          </Pressable>
        ))}
      </ScrollView>
      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Username" value={handle} onChangeText={(value) => setHandle(value.replace(/\s/g, '').replace(/^@/, ''))} />
      <Field label="Bio" value={bio} onChangeText={setBio} multiline />
      <Field label="City" value={city} onChangeText={setCity} />
      <View style={{ marginTop: 18 }}>
        <Button
          label="Save profile"
          onPress={() => {
            if (!name.trim() || !handle.trim()) {
              showToast('Name and username are required');
              return;
            }
            updateProfile({ name: name.trim(), handle: handle.trim(), bio: bio.trim(), city: city.trim(), avatar });
            showToast('Profile updated');
            router.back();
          }}
        />
      </View>
    </ScrollView>
  );
}

function Field({ label, value, onChangeText, multiline = false }: { label: string; value: string; onChangeText: (value: string) => void; multiline?: boolean }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={textType.kicker}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} multiline={multiline} style={[{ fontSize: 17, color: colors.ink, paddingVertical: 8, minHeight: multiline ? 70 : undefined }, noOutline]} />
    </View>
  );
}
