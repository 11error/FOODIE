import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
  Newsreader_600SemiBold,
} from '@expo-google-fonts/newsreader';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../store/AppContext';
import { colors, font } from '../theme';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    Newsreader_600SemiBold,
  });

  if (!loaded && !error) return <Wordmark />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.frame }}>
      <SafeAreaProvider>
        <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.bg }}>
          <AppProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.bg },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="country" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="review/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="edit-profile" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="search" options={{ animation: 'fade' }} />
            </Stack>
            <Toaster />
          </AppProvider>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Wordmark() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 58, color: colors.ink, fontFamily: font.serifIt }}>Mise</Text>
    </View>
  );
}

function Toaster() {
  const { toast, clearToast } = useApp();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 78, zIndex: 40, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 16, maxWidth: 420 }}>
        <Text style={{ color: colors.ivory, flexShrink: 1 }}>{toast.message}</Text>
        {toast.action ? (
          <Pressable
            onPress={() => {
              toast.action?.onPress();
              clearToast();
            }}
          >
            <Text style={{ color: '#E7C7B8' }}>{toast.action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
