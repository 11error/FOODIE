import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { RestaurantCard, SaveButton } from '../../components/RestaurantCard';
import { Icon } from '../../components/Icon';
import { Avatar, Chip, Photo, SearchField, SectionTitle, useTopInset } from '../../components/ui';
import { RESTAURANTS } from '../../data/restaurants';
import { buildActivity, exploreSections } from '../../lib/food';
import { useApp } from '../../store/AppContext';
import { colors, font, pressedStyle, type as textType } from '../../theme';

export default function ExploreScreen() {
  const router = useRouter();
  const insets = useTopInset();
  const { selectedCountry, following } = useApp();
  const inCountry = RESTAURANTS.filter((restaurant) => restaurant.country === selectedCountry);
  const featured = inCountry.find((restaurant) => restaurant.featured) ?? [...inCountry].sort((a, b) => b.rating - a.rating)[0];
  const sections = exploreSections(selectedCountry, following);
  const activity = buildActivity(following).slice(0, 8);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={{ paddingTop: insets + 10, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: font.serifIt, fontSize: 34, color: colors.ink }}>Mise</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Selected country ${selectedCountry}. Change country`}
          onPress={() => router.push('/country')}
          style={({ pressed }) => [
            { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
            pressedStyle(pressed),
          ]}
        >
          <Text style={{ fontSize: 14, color: colors.ink }}>{selectedCountry}</Text>
          <Icon name="chevron" size={14} />
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="Search restaurants" onPress={() => router.push('/search')} style={{ marginTop: 16, marginHorizontal: 20 }}>
        <View pointerEvents="none">
          <SearchField value="" onChangeText={() => undefined} placeholder="Restaurants, cities, cuisines" />
        </View>
      </Pressable>

      {!featured ? (
        <View style={{ paddingHorizontal: 24, paddingTop: 48 }}>
          <Text style={textType.kicker}>Nothing mapped yet</Text>
          <Text style={[textType.title, { marginTop: 8 }]}>No tables in {selectedCountry}.</Text>
          <Text style={[textType.body, { marginTop: 8 }]}>Mise is still gathering places here. Japan, Singapore, and France are ready to wander.</Text>
          <Pressable onPress={() => router.push('/country')} style={{ marginTop: 18 }}>
            <Text style={{ color: colors.ink, textDecorationLine: 'underline' }}>Choose another country</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Pressable onPress={() => router.push(`/restaurant/${featured.id}`)} style={{ marginTop: 22 }}>
            <View style={{ height: 460 }}>
              <Photo uri={featured.photos[0]} style={{ width: '100%', height: 460, backgroundColor: colors.bgDeep }} />
              <LinearGradient
                colors={['rgba(20,16,12,0)', 'rgba(20,16,12,0.08)', 'rgba(20,16,12,0.78)']}
                style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 250 }}
              />
              <View style={{ position: 'absolute', top: 16, right: 16 }}>
                <SaveButton restaurantId={featured.id} floating />
              </View>
              <View style={{ position: 'absolute', left: 20, right: 64, bottom: 22 }}>
                <Text style={{ color: 'rgba(251,248,244,0.78)', letterSpacing: 1.8, fontSize: 11 }}>EDITOR'S TABLE</Text>
                <Text style={{ fontFamily: font.serif, fontSize: 40, lineHeight: 42, color: colors.ivory, marginTop: 6 }}>{featured.name}</Text>
                <Text style={{ color: 'rgba(251,248,244,0.88)', marginTop: 8 }}>
                  {featured.city} · {featured.cuisine}
                </Text>
              </View>
            </View>
          </Pressable>

          {activity.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 18, paddingTop: 22 }}>
              {activity.map((item) => (
                <Pressable key={item.id} onPress={() => router.push(`/restaurant/${item.restaurantId}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 230 }}>
                  <Avatar uri={item.avatar} size={28} />
                  <Text style={{ fontSize: 13, color: colors.inkSoft, flexShrink: 1 }} numberOfLines={2}>
                    <Text style={{ color: colors.ink }}>{item.name}</Text> {item.verb} {restaurantName(item.restaurantId)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 18 }}>
            {['Cafe', 'Fine dining', 'Street food', 'Hotpot', 'Dessert'].map((label) => (
              <Chip key={label} label={label} onPress={() => router.push(`/search?q=${encodeURIComponent(label)}`)} />
            ))}
          </ScrollView>

          {sections.map((section) => (
            <View key={section.key} style={{ marginTop: 28 }}>
              <SectionTitle
                kicker={section.kicker}
                title={section.title}
                action="See all"
                onAction={() => router.push(`/search?category=${section.key}`)}
              />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
                {section.restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} id={restaurant.id} />
                ))}
              </ScrollView>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function restaurantName(id: string) {
  return RESTAURANTS.find((restaurant) => restaurant.id === id)?.name ?? 'a restaurant';
}
