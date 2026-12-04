import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Sheet } from '../../components/FilterSheet';
import { RestaurantRow } from '../../components/RestaurantCard';
import { Button, ScreenHeader } from '../../components/ui';
import { noOutline } from '../../components/ui';
import { getRestaurant } from '../../data/restaurants';
import { param } from '../../lib/format';
import { useApp } from '../../store/AppContext';
import { colors, type as textType } from '../../theme';

export default function FolderScreen() {
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const id = param(raw);
  const router = useRouter();
  const app = useApp();
  const folder = app.folders.find((item) => item.id === id);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(folder?.name ?? '');
  const [adding, setAdding] = useState(false);
  const visited = app.entries.filter((entry) => entry.status === 'visited');
  const inside = visited.filter((entry) => entry.folderIds.includes(id));

  if (!folder) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Folder" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        kicker="Folder"
        title={folder.name}
        right={<Pressable onPress={() => setRenaming(true)}><Text style={{ color: colors.inkSoft }}>Edit</Text></Pressable>}
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {inside.map((entry) => (
          <RestaurantRow
            key={entry.restaurantId}
            id={entry.restaurantId}
            right={<Pressable onPress={() => app.toggleFolder(entry.restaurantId, id)}><Text style={{ color: colors.mute }}>Remove</Text></Pressable>}
          />
        ))}
        {!inside.length ? <Text style={[textType.body, { marginTop: 12 }]}>This folder is empty.</Text> : null}
        <View style={{ marginTop: 18, gap: 10 }}>
          <Button label="Add a place" onPress={() => setAdding(true)} />
          <Button label="Delete folder" variant="ghost" onPress={() => { app.deleteFolder(id); router.back(); }} />
        </View>
      </ScrollView>
      <Sheet visible={renaming} onClose={() => setRenaming(false)}>
        <View style={{ padding: 20, gap: 12 }}>
          <Text style={textType.heading}>Rename</Text>
          <TextInput value={name} onChangeText={setName} style={[{ fontSize: 18, color: colors.ink }, noOutline]} />
          <Button label="Save" onPress={() => { app.renameFolder(id, name); setRenaming(false); }} />
        </View>
      </Sheet>
      <Sheet visible={adding} onClose={() => setAdding(false)}>
        <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
          <Text style={textType.heading}>Visited places</Text>
          {visited.map((entry) => (
            <RestaurantRow key={entry.restaurantId} id={entry.restaurantId} onPress={() => app.toggleFolder(entry.restaurantId, id)} detail={entry.folderIds.includes(id) ? 'In this folder' : getRestaurant(entry.restaurantId)?.city} />
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}
