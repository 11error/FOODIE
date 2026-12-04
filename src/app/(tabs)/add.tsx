import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Photo, SearchField, useTopInset } from '../../components/ui';
import { identifyLink, SAMPLE_LINKS } from '../../data/importLinks';
import { getRestaurant, RESTAURANTS } from '../../data/restaurants';
import { matchesQuery } from '../../lib/food';
import { useApp } from '../../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../../theme';
import type { Platform } from '../../types';
import { noOutline } from '../../components/ui';

const LINES = ['Reading the link', 'Listening to the caption', 'Looking for a kitchen', 'Checking the city'];

export default function AddScreen() {
  const router = useRouter();
  const top = useTopInset();
  const { saveImported, lists, canEditList } = useApp();
  const [step, setStep] = useState<'home' | 'paste' | 'processing' | 'pick' | 'unknown' | 'confirm' | 'done'>('home');
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState<Platform>('tiktok');
  const [ids, setIds] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [listId, setListId] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [line, setLine] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step !== 'processing') return;
    progress.setValue(0);
    setLine(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: 1600, useNativeDriver: false });
    animation.start();
    const ticker = setInterval(() => setLine((value) => (value + 1) % LINES.length), 420);
    const timer = setTimeout(() => {
      const result = identifyLink(url);
      setPlatform(result.platform);
      setIds(result.restaurantIds);
      if (result.restaurantIds.length > 1) setStep('pick');
      else if (result.restaurantIds.length === 1) {
        setChosen(result.restaurantIds[0]);
        setStep('confirm');
      } else setStep('unknown');
    }, 1700);
    return () => {
      animation.stop();
      clearInterval(ticker);
      clearTimeout(timer);
    };
  }, [progress, step, url]);

  function begin(nextUrl: string) {
    setUrl(nextUrl);
    setNote('');
    setListId(null);
    setStep('processing');
  }

  const restaurant = chosen ? getRestaurant(chosen) : undefined;
  const editableLists = lists.filter((list) => canEditList(list));
  const manualResults = RESTAURANTS.filter((item) => matchesQuery(item, manual)).slice(0, 8);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: top + 18, paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {step === 'home' || step === 'paste' ? (
        <>
          <Text style={textType.kicker}>Add a place</Text>
          <Text style={[textType.title, { marginTop: 8 }]}>Save a table from a clip.</Text>
          <Text style={[textType.body, { marginTop: 10 }]}>
            In the real app, you would tap Share in TikTok, Instagram or YouTube and choose Mise. This prototype simulates that handoff on your device. Nothing is sent to those platforms.
          </Text>
          {step === 'paste' ? (
            <View style={{ marginTop: 22 }}>
              <Text style={textType.kicker}>Link</Text>
              <TextInput
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Paste a TikTok, Reel, Short or page"
                placeholderTextColor={colors.mute}
                style={[{ marginTop: 8, fontSize: 16, color: colors.ink, paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.lineStrong }, noOutline]}
              />
              <View style={{ marginTop: 16 }}>
                <Button label="Identify the restaurant" onPress={() => begin(url)} disabled={!url.trim()} />
              </View>
            </View>
          ) : (
            <View style={{ marginTop: 22 }}>
              <Button label="Paste a link" onPress={() => setStep('paste')} />
            </View>
          )}
          <Text style={[textType.kicker, { marginTop: 28 }]}>Or try a sample</Text>
          <View style={{ marginTop: 12, gap: 10 }}>
            {SAMPLE_LINKS.map((sample) => (
              <Pressable key={sample.url} accessibilityRole="button" accessibilityLabel={sample.label} onPress={() => begin(sample.url)} style={({ pressed }) => [row, pressedStyle(pressed)]}>
                <Text style={{ fontSize: 12, letterSpacing: 1.2, color: colors.mute }}>{sample.platform.toUpperCase()}</Text>
                <Text style={{ fontFamily: font.serif, fontSize: 18, color: colors.ink, marginTop: 2 }}>{sample.label.replace(/^.*·\s*/, '')}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {step === 'processing' ? (
        <View style={{ paddingTop: 80 }}>
          <Text style={{ fontFamily: font.serifIt, fontSize: 34, color: colors.ink }}>{LINES[line]}</Text>
          <View style={{ height: 2, backgroundColor: colors.line, marginTop: 22 }}>
            <Animated.View style={{ height: 2, backgroundColor: colors.ink, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
          </View>
          <Text style={[textType.meta, { marginTop: 16 }]}>Matching locally. The link never leaves this prototype.</Text>
        </View>
      ) : null}

      {step === 'pick' ? (
        <>
          <Text style={textType.kicker}>A few kitchens came up</Text>
          <Text style={[textType.title, { marginTop: 8 }]}>Which one is it?</Text>
          <View style={{ marginTop: 18, gap: 12 }}>
            {ids.map((id) => {
              const item = getRestaurant(id);
              if (!item) return null;
              return (
                <Pressable key={id} accessibilityRole="button" accessibilityLabel={item.name} onPress={() => { setChosen(id); setStep('confirm'); }} style={({ pressed }) => [{ flexDirection: 'row', gap: 12 }, pressedStyle(pressed)]}>
                  <Photo uri={item.photos[0]} style={{ width: 84, height: 84, borderRadius: 14 }} />
                  <View style={{ flex: 1, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: font.serif, fontSize: 20, color: colors.ink }}>{item.name}</Text>
                    <Text style={textType.meta}>{item.city}, {item.country}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Pressable onPress={() => setStep('unknown')} style={{ marginTop: 20 }}>
            <Text style={{ color: colors.inkSoft }}>None of these</Text>
          </Pressable>
        </>
      ) : null}

      {step === 'unknown' ? (
        <>
          <Text style={textType.kicker}>No clear match</Text>
          <Text style={[textType.title, { marginTop: 8 }]}>Choose it yourself.</Text>
          <Text style={[textType.body, { marginTop: 8 }]}>The clip did not point to a single kitchen. Search the places already in Mise.</Text>
          <View style={{ marginTop: 16 }}>
            <SearchField value={manual} onChangeText={setManual} placeholder="Name, city or dish" autoFocus />
          </View>
          <View style={{ marginTop: 8 }}>
            {manualResults.map((item) => (
              <Pressable key={item.id} onPress={() => { setChosen(item.id); setStep('confirm'); }} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.line }}>
                <Text style={{ fontFamily: font.serif, fontSize: 18 }}>{item.name}</Text>
                <Text style={textType.meta}>{item.city} · {item.cuisine}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {step === 'confirm' && restaurant ? (
        <>
          <Text style={textType.kicker}>{ids.length ? 'Likely match' : 'Your pick'}</Text>
          <Photo uri={restaurant.photos[0]} style={{ width: '100%', height: 220, borderRadius: 18, marginTop: 12 }} />
          <Text style={[textType.title, { marginTop: 14 }]}>{restaurant.name}</Text>
          <Text style={textType.meta}>{restaurant.neighbourhood}, {restaurant.city}</Text>
          <Text style={[textType.body, { marginTop: 8 }]}>{restaurant.description}</Text>
          <Pressable onPress={() => setStep('unknown')} style={{ marginTop: 10 }}>
            <Text style={{ color: colors.inkSoft }}>Not the right place</Text>
          </Pressable>
          <Text style={[textType.kicker, { marginTop: 22 }]}>Save to</Text>
          <Text style={{ marginTop: 8, fontSize: 16, color: colors.ink }}>Want to Visit</Text>
          <Text style={[textType.kicker, { marginTop: 18 }]}>Also add to a collection</Text>
          <View style={{ marginTop: 8 }}>
            <Pressable onPress={() => setListId(null)} style={{ paddingVertical: 8 }}>
              <Text style={{ color: listId ? colors.mute : colors.ink }}>{listId ? 'No extra collection' : 'Just Want to Visit'}</Text>
            </Pressable>
            {editableLists.map((list) => (
              <Pressable key={list.id} onPress={() => setListId(list.id)} style={{ paddingVertical: 8 }}>
                <Text style={{ color: listId === list.id ? colors.ink : colors.mute }}>{list.title}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="A note, if you want one"
            placeholderTextColor={colors.mute}
            style={[{ marginTop: 8, fontSize: 16, color: colors.ink, paddingVertical: 12 }, noOutline]}
          />
          <View style={{ marginTop: 16 }}>
            <Button
              label="Save restaurant"
              onPress={() => {
                saveImported({ restaurantId: restaurant.id, platform, url, note, listId });
                setStep('done');
              }}
            />
          </View>
        </>
      ) : null}

      {step === 'done' && restaurant ? (
        <View style={{ paddingTop: 48 }}>
          <Text style={textType.kicker}>Saved</Text>
          <Text style={[textType.title, { marginTop: 8 }]}>{restaurant.name} is on your list.</Text>
          <Text style={[textType.body, { marginTop: 8 }]}>You will find it in Want to Visit, with the original link attached.</Text>
          <View style={{ marginTop: 22, gap: 10 }}>
            <Button label="View the restaurant" onPress={() => router.push(`/restaurant/${restaurant.id}`)} />
            <Button label="Save another" variant="ghost" onPress={() => { setStep('home'); setUrl(''); setChosen(null); }} />
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const row = {
  paddingVertical: 14,
  borderTopWidth: 1,
  borderColor: colors.line,
};
