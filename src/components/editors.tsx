import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getRestaurant } from '../data/restaurants';
import { useApp } from '../store/AppContext';
import { colors, type as textType } from '../theme';
import { noOutline } from './ui';
import { Sheet } from './FilterSheet';
import { Button } from './ui';

export function NoteEditor({ restaurantId, visible, onClose }: { restaurantId: string; visible: boolean; onClose: () => void }) {
  const { getEntry, setNote } = useApp();
  const entry = getEntry(restaurantId);
  const [text, setText] = useState(entry?.notes ?? '');
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (visible) setText(getEntry(restaurantId)?.notes ?? '');
  }, [visible, restaurantId, getEntry]);

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16), gap: 14 }}>
        <Text style={textType.heading}>A note to yourself</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="What do you want to remember?"
          placeholderTextColor={colors.mute}
          multiline
          style={[{ minHeight: 90, fontSize: 16, color: colors.ink, textAlignVertical: 'top' }, noOutline]}
        />
        <Button
          label="Save note"
          onPress={() => {
            setNote(restaurantId, text.trim());
            onClose();
          }}
        />
      </View>
    </Sheet>
  );
}

export function FolderEditor({ restaurantId, visible, onClose }: { restaurantId: string; visible: boolean; onClose: () => void }) {
  const { folders, getEntry, toggleFolder, createFolder } = useApp();
  const entry = getEntry(restaurantId);
  const [name, setName] = useState('');
  const insets = useSafeAreaInsets();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16), gap: 8 }}>
        <Text style={textType.heading}>File under</Text>
        <Text style={textType.meta}>A place can live in more than one folder.</Text>
        {folders.map((folder) => {
          const on = entry?.folderIds.includes(folder.id);
          return (
            <Pressable key={folder.id} onPress={() => toggleFolder(restaurantId, folder.id)} style={{ paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, color: colors.ink }}>{folder.name}</Text>
              <Text style={{ color: colors.mute }}>{on ? 'Added' : 'Add'}</Text>
            </Pressable>
          );
        })}
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New folder"
          placeholderTextColor={colors.mute}
          style={[{ borderTopWidth: 1, borderColor: colors.line, paddingVertical: 12, fontSize: 16, color: colors.ink }, noOutline]}
        />
        <Button
          label="Create folder"
          variant="ghost"
          onPress={() => {
            const id = createFolder(name);
            if (id) {
              toggleFolder(restaurantId, id);
              setName('');
            }
          }}
        />
      </View>
    </Sheet>
  );
}

export function ListEditor({ restaurantId, visible, onClose }: { restaurantId: string; visible: boolean; onClose: () => void }) {
  const { lists, canEditList, addToList, createList } = useApp();
  const [name, setName] = useState('');
  const insets = useSafeAreaInsets();
  const mine = lists.filter((list) => canEditList(list));
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(insets.bottom, 16), gap: 8 }}>
        <Text style={textType.heading}>Add to a collection</Text>
        {mine.map((list) => (
          <Pressable
            key={list.id}
            onPress={() => {
              addToList(list.id, restaurantId);
              onClose();
            }}
            style={{ paddingVertical: 12 }}
          >
            <Text style={{ fontSize: 16, color: colors.ink }}>{list.title}</Text>
            <Text style={textType.meta}>{list.entries.length} places</Text>
          </Pressable>
        ))}
        <TextInput value={name} onChangeText={setName} placeholder="New collection" placeholderTextColor={colors.mute} style={[{ paddingVertical: 12, fontSize: 16, color: colors.ink }, noOutline]} />
        <Button
          label="Create and add"
          onPress={() => {
            const id = createList(name, '');
            if (!id) return;
            addToList(id, restaurantId);
            setName('');
            onClose();
          }}
        />
        <Text style={textType.meta}>{getRestaurant(restaurantId)?.name}</Text>
      </View>
    </Sheet>
  );
}
