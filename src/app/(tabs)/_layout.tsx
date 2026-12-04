import { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../components/Icon';
import { colors } from '../../theme';

const META: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Explore', icon: 'explore' },
  map: { label: 'Map', icon: 'map' },
  add: { label: 'Add', icon: 'plus' },
  food: { label: 'My Food', icon: 'food' },
  profile: { label: 'Profile', icon: 'person' },
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <Bar state={props.state} navigateToTab={props.navigateToTab} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Explore' }} />
      <Tabs.Screen name="map" options={{ title: 'Map' }} />
      <Tabs.Screen name="add" options={{ title: 'Add' }} />
      <Tabs.Screen name="food" options={{ title: 'My Food' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

function Bar({ state, navigateToTab }: { state: { index: number; routes: { key: string; name: string }[] }; navigateToTab: (key: string) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.paper,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 10),
      }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const item = META[route.name] ?? { label: route.name, icon: 'explore' as IconName };
        const isAdd = route.name === 'add';
        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => navigateToTab(route.key)}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
          >
            {isAdd ? (
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="plus" size={18} color={colors.ivory} />
              </View>
            ) : (
              <Icon name={item.icon} size={22} color={focused ? colors.ink : colors.mute} />
            )}
            <Text style={{ fontSize: 10, letterSpacing: 0.2, color: focused || isAdd ? colors.ink : colors.mute }}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
